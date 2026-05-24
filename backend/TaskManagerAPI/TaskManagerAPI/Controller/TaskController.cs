using Microsoft.AspNetCore.Mvc;
using TaskManagerAPI.Data;
using TaskManagerAPI.Models;
using Microsoft.EntityFrameworkCore;


namespace TaskManagerAPI.Controller
{
    [Route("api/[controller]")]
    [ApiController]
    public class TasksController : ControllerBase
    {
        private readonly TaskContext _context;

        public TasksController(TaskContext context)
        {
            _context = context;
        }



    
    [HttpGet]

        public async Task<ActionResult<IEnumerable<TaskItem>>> GetTasks()
        {
            return await _context.TaskItems.ToListAsync();
        }


        [HttpGet("{id}")]
        public async Task<ActionResult<TaskItem>> GetTaskItem(long id)
        {
            var taskItem = await _context.TaskItems.FindAsync(id);

            if (taskItem == null)
            {
                return NotFound();
            }

            return taskItem;
        }

        [HttpPost]
        public async Task<ActionResult<TaskItem>> PostTask(TaskItem taskItem)
        {
            // normalize incoming values to canonical forms
            taskItem.Status = NormalizeStatus(taskItem.Status);
            taskItem.Priority = NormalizePriority(taskItem.Priority);
            taskItem.DueDate = NormalizeDueDate(taskItem.DueDate);

            _context.TaskItems.Add(taskItem);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTaskItem), new { id = taskItem.Id }, taskItem);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutTask(long id, TaskItem taskItem)
        {
            if (id != taskItem.Id)
            {
                return BadRequest();
            }
            // normalize incoming values to canonical forms before saving
            taskItem.Status = NormalizeStatus(taskItem.Status);
            taskItem.Priority = NormalizePriority(taskItem.Priority);
            taskItem.DueDate = NormalizeDueDate(taskItem.DueDate);

            _context.Entry(taskItem).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TaskItemExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }
            return NoContent();
        }

        private string NormalizeStatus(string status)
        {
            if (string.IsNullOrWhiteSpace(status)) return "Planned";
            var s = status.Trim().ToLowerInvariant();
            if (s == "planned") return "Planned";
            if (s == "in progress" || s == "inprogress" || s == "in-progress") return "In Progress";
            if (s == "completed" || s == "complete" || s == "done") return "Completed";
            return "Planned";
        }

        private string NormalizePriority(string priority)
        {
            if (string.IsNullOrWhiteSpace(priority)) return "Low";
            var p = priority.Trim().ToLowerInvariant();
            if (p == "low") return "Low";
            if (p == "medium") return "Medium";
            if (p == "high") return "High";
            return "Low";
        }

        private DateTime NormalizeDueDate(DateTime dueDate)
        {
            if (dueDate == default(DateTime))
            {
                return DateTime.UtcNow;
            }
            return dueDate;
        }

        private bool TaskItemExists(long id)
        {
            return _context.TaskItems.Any(e => e.Id == id);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTask(long id)
        {
            var taskItem = await _context.TaskItems.FindAsync(id);
            if (taskItem == null)
            {
                return NotFound();
            }
            _context.TaskItems.Remove(taskItem);
            await _context.SaveChangesAsync();
            return NoContent();
        }

}

}