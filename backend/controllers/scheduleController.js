const Course = require('../models/Course');

exports.generateSchedule = async (req, res) => {
  try {
    // Step 1: Fetch all pending tasks of the user
    const courses = await Course.find({ userId: req.user.id });
    
    let pendingTasks = [];
    courses.forEach(course => {
      course.topics.forEach(topic => {
        if (topic.status === 'pending') {
          pendingTasks.push({
            courseId: course._id,
            courseName: course.courseName,
            topicId: topic._id,
            title: topic.title,
            deadline: topic.deadline,
            estimatedHours: topic.estimatedHours,
            originalHours: topic.estimatedHours
          });
        }
      });
    });

    // Step 2: Sort by deadline ascending
    pendingTasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    // Step 3: Allocate tasks within daily study limit
    const MAX_HOURS_PER_DAY = 4;
    const schedule = [];
    let currentDayTasks = [];
    let currentDayHours = 0;
    
    // We assume the schedule starts from today
    let currentDayDate = new Date();
    currentDayDate.setHours(0, 0, 0, 0);

    // Deep copy to allow splitting tasks
    let tasksToProcess = [...pendingTasks];

    while (tasksToProcess.length > 0) {
      let task = tasksToProcess[0];

      if (currentDayHours + task.estimatedHours <= MAX_HOURS_PER_DAY) {
        // Fits perfectly
        currentDayTasks.push({
          ...task,
          allocatedHours: task.estimatedHours
        });
        currentDayHours += task.estimatedHours;
        tasksToProcess.shift(); // Remove processed task
      } else if (currentDayHours < MAX_HOURS_PER_DAY) {
        // Split the task: fill the remaining time for the day and carry the rest to the next day
        const hoursAvailable = MAX_HOURS_PER_DAY - currentDayHours;
        
        currentDayTasks.push({
          ...task,
          allocatedHours: hoursAvailable
        });
        
        // Update task processing list with remaining hours
        tasksToProcess[0].estimatedHours = Number((task.estimatedHours - hoursAvailable).toFixed(2));
        currentDayHours = MAX_HOURS_PER_DAY; // Maxed out the day
      }

      // If day is full or no more tasks, save the day's schedule and move to next day
      if (currentDayHours === MAX_HOURS_PER_DAY || tasksToProcess.length === 0) {
        if (currentDayTasks.length > 0) {
          schedule.push({
            date: new Date(currentDayDate),
            totalHours: currentDayHours,
            tasks: currentDayTasks
          });
        }
        
        // Reset for the next day
        currentDayTasks = [];
        currentDayHours = 0;
        currentDayDate.setDate(currentDayDate.getDate() + 1);
      }
    }

    // Step 4: Return structured daily schedule
    res.json(schedule);
  } catch (error) {
    console.error('Error generating schedule:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};
