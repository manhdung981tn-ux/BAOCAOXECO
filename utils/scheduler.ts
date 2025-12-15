import { DailySchedule, DriverId } from '../types';
import { addDays, format } from 'date-fns';

interface FixedDriversConfig {
  hn1: string;
  hn2: string;
}

/**
 * Calculates a single day's schedule based on inputs and the previous day's context.
 */
export const calculateDaySchedule = (
  dateStr: string,
  off1: DriverId | '',
  off2: DriverId | '',
  off3: DriverId | '',
  off4: DriverId | '',
  yesterdayNextSleeper: DriverId,
  allDrivers: DriverId[],
  fixedDrivers: FixedDriversConfig,
  manualNextSleeperOverride?: DriverId | '',
  manualHn1Override?: DriverId | '',
  manualHn2Override?: DriverId | '',
  existingShiftInfo?: Record<string, string>,
  replacementCounts?: Record<string, number>,
  manualTnOrder?: DriverId[]
): DailySchedule => {
  const offDrivers = new Set([off1, off2, off3, off4].filter(Boolean));

  // 1. Determine HN 3 (The person who slept last night works in HN today)
  let hn3 = yesterdayNextSleeper;
  
  // FIXED DRIVERS: Use provided configuration or fallback to defaults if not set/valid
  const fixedHn1Candidate = (fixedDrivers.hn1 && allDrivers.includes(fixedDrivers.hn1)) 
    ? fixedDrivers.hn1 
    : (allDrivers.length > 0 ? allDrivers[0] : "Xe 01");

  const fixedHn2Candidate = (fixedDrivers.hn2 && allDrivers.includes(fixedDrivers.hn2)) 
    ? fixedDrivers.hn2 
    : (allDrivers.length > 1 ? allDrivers[1] : "Xe 02");

  // Create a pool of available drivers (exclude Off drivers and HN3)
  // We prioritize the order in allDrivers for replacement logic
  let availablePool = allDrivers.filter(d => 
    !offDrivers.has(d) && 
    d !== hn3
    // Note: We don't exclude fixed candidates yet, we check their availability logic below
  );

  // Helper to pick a driver from pool (handling overrides and availability)
  const assignHnDriver = (
    fixedCandidate: string, 
    overrideCandidate: string | undefined | '',
    currentPool: string[]
  ): { assigned: string, remainingPool: string[] } => {
    let assigned = "";
    let newPool = [...currentPool];

    // Check if fixed driver is available (Not off, not working HN3)
    const isFixedAvailable = !offDrivers.has(fixedCandidate) && fixedCandidate !== hn3;

    if (isFixedAvailable) {
      assigned = fixedCandidate;
      // Remove from pool if they are in it
      newPool = newPool.filter(d => d !== assigned);
    } else {
      // Fixed driver is OFF -> Need Replacement
      
      // 1. Check Override
      if (overrideCandidate && newPool.includes(overrideCandidate)) {
        assigned = overrideCandidate;
        newPool = newPool.filter(d => d !== assigned);
      } else {
        // 2. Auto-fill from Pool
        // Remove the fixedCandidate from consideration
        let candidates = newPool.filter(d => d !== fixedCandidate);
        
        // Sort candidates by replacement count to ensure fair rotation
        if (replacementCounts) {
          candidates.sort((a, b) => {
            const countA = replacementCounts[a] || 0;
            const countB = replacementCounts[b] || 0;
            if (countA !== countB) return countA - countB;
            // Stable sort based on original pool index (which reflects list order)
            return currentPool.indexOf(a) - currentPool.indexOf(b);
          });
        }

        if (candidates.length > 0) {
          assigned = candidates[0]; // Take the driver with least replacements
          newPool = newPool.filter(d => d !== assigned);
        } else {
          assigned = "Thiếu xe";
        }
      }
    }
    return { assigned, remainingPool: newPool };
  };
  
  const isHn2Reserved = !offDrivers.has(fixedHn2Candidate) && fixedHn2Candidate !== hn3;
  let poolForHn1 = availablePool.filter(d => isHn2Reserved ? d !== fixedHn2Candidate : true);

  // 2. Assign HN 1
  const resultHn1 = assignHnDriver(fixedHn1Candidate, manualHn1Override, poolForHn1);
  const hn1 = resultHn1.assigned;
  
  // Re-sync pool
  let poolForHn2 = availablePool.filter(d => d !== hn1);

  // 3. Assign HN 2
  const resultHn2 = assignHnDriver(fixedHn2Candidate, manualHn2Override, poolForHn2);
  const hn2 = resultHn2.assigned;

  // 4. Remaining pool becomes Thai Nguyen List
  let tnDrivers = resultHn2.remainingPool;

  // APPLY MANUAL ORDER IF EXISTS
  // This logic ensures we respect the user's manual sort, but only for drivers who are actually available in the calculated pool
  if (manualTnOrder && manualTnOrder.length > 0) {
    const ordered = manualTnOrder.filter(d => tnDrivers.includes(d)); // Keep only valid ones
    const others = tnDrivers.filter(d => !manualTnOrder.includes(d)); // Find any new/missing ones
    tnDrivers = [...ordered, ...others];
  }

  // 5. Determine Next Sleeper
  let nextSleeper = "N/A";
  
  if (manualNextSleeperOverride && allDrivers.includes(manualNextSleeperOverride)) {
    nextSleeper = manualNextSleeperOverride;
  } else if (tnDrivers.length > 0) {
    nextSleeper = tnDrivers[0];
  }

  return {
    date: dateStr,
    offDriver1: off1,
    offDriver2: off2,
    offDriver3: off3,
    offDriver4: off4,
    prevSleeper: yesterdayNextSleeper,
    hn1,
    hn2,
    hn3,
    tnDrivers,
    nextSleeper,
    overrideHn1: manualHn1Override,
    overrideHn2: manualHn2Override,
    overrideNextSleeper: manualNextSleeperOverride,
    shiftInfo: existingShiftInfo || {},
    manualTnOrder // Persist the order preference
  };
};

/**
 * Regenerates the entire chain of schedules.
 */
export const recalculateChain = (
  currentSchedules: DailySchedule[],
  allDrivers: DriverId[],
  fixedDrivers: FixedDriversConfig,
  startIndex: number = 0
): DailySchedule[] => {
  const newSchedules = [...currentSchedules];
  
  // Initialize replacement counts
  const replacementCounts: Record<string, number> = {};
  allDrivers.forEach(d => replacementCounts[d] = 0);

  // Tally up usage from day 0 to startIndex - 1
  for (let i = 0; i < startIndex; i++) {
    const day = newSchedules[i];
    // If hn1 is not the fixed driver (and is a valid driver), it's a replacement
    if (day.hn1 && day.hn1 !== fixedDrivers.hn1 && allDrivers.includes(day.hn1)) {
       replacementCounts[day.hn1] = (replacementCounts[day.hn1] || 0) + 1;
    }
    // If hn2 is not the fixed driver (and is a valid driver), it's a replacement
    if (day.hn2 && day.hn2 !== fixedDrivers.hn2 && allDrivers.includes(day.hn2)) {
       replacementCounts[day.hn2] = (replacementCounts[day.hn2] || 0) + 1;
    }
  }

  for (let i = startIndex; i < newSchedules.length; i++) {
    const currentDay = newSchedules[i];
    
    // Determine previous sleeper. 
    let prevSleeperForToday = currentDay.prevSleeper;
    
    if (i > 0) {
      prevSleeperForToday = newSchedules[i - 1].nextSleeper;
    }

    // Handle backward compatibility
    const off4 = currentDay.offDriver4 || '';

    const newDay = calculateDaySchedule(
      currentDay.date,
      currentDay.offDriver1,
      currentDay.offDriver2,
      currentDay.offDriver3,
      off4,
      prevSleeperForToday,
      allDrivers,
      fixedDrivers,
      currentDay.overrideNextSleeper,
      currentDay.overrideHn1,
      currentDay.overrideHn2,
      currentDay.shiftInfo, // Preserve existing notes
      replacementCounts, // Pass the running counts
      currentDay.manualTnOrder // Pass manual sort
    );

    // Update counts based on the newly calculated day
    if (newDay.hn1 && newDay.hn1 !== fixedDrivers.hn1 && allDrivers.includes(newDay.hn1)) {
       replacementCounts[newDay.hn1] = (replacementCounts[newDay.hn1] || 0) + 1;
    }
    if (newDay.hn2 && newDay.hn2 !== fixedDrivers.hn2 && allDrivers.includes(newDay.hn2)) {
       replacementCounts[newDay.hn2] = (replacementCounts[newDay.hn2] || 0) + 1;
    }

    newSchedules[i] = newDay;
  }

  return newSchedules;
};

export const generateInitialMonth = (
  startDate: Date, 
  startSleeper: DriverId, 
  allDrivers: DriverId[],
  fixedDrivers: FixedDriversConfig
): DailySchedule[] => {
  const days: DailySchedule[] = [];
  let currentSleeper = startSleeper;
  
  // Track replacement counts for the initial generation
  const replacementCounts: Record<string, number> = {};
  allDrivers.forEach(d => replacementCounts[d] = 0);

  for (let i = 0; i < 31; i++) { 
    const dateStr = format(addDays(startDate, i), 'yyyy-MM-dd');
    const schedule = calculateDaySchedule(
      dateStr, '', '', '', '', 
      currentSleeper, 
      allDrivers, 
      fixedDrivers,
      undefined, undefined, undefined, undefined,
      replacementCounts
    );
    
    // Update counts
    if (schedule.hn1 && schedule.hn1 !== fixedDrivers.hn1 && allDrivers.includes(schedule.hn1)) {
       replacementCounts[schedule.hn1] = (replacementCounts[schedule.hn1] || 0) + 1;
    }
    if (schedule.hn2 && schedule.hn2 !== fixedDrivers.hn2 && allDrivers.includes(schedule.hn2)) {
       replacementCounts[schedule.hn2] = (replacementCounts[schedule.hn2] || 0) + 1;
    }

    days.push(schedule);
    currentSleeper = schedule.nextSleeper;
  }
  return days;
};