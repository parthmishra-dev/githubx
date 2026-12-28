exports.createProjectValidator = (req) => {
  if (!req.body.name) return { message: "Project name is required" };
  if (req.body.visibility && !["public", "private", "organization"].includes(req.body.visibility)) {
    return { message: "Invalid visibility" };
  }
  return true;
};

exports.createTaskValidator = (req) => {
  if (!req.body.title) return { message: "Task title is required" };
  if (req.body.priority && !["low", "medium", "high", "critical"].includes(req.body.priority)) {
    return { message: "Invalid priority" };
  }
  return true;
};

exports.moveTaskValidator = (req) => {
  if (!req.params.taskId) return { message: "Task ID is required" };
  if (!req.body.status) return { message: "New status is required" };
  return true;
};
