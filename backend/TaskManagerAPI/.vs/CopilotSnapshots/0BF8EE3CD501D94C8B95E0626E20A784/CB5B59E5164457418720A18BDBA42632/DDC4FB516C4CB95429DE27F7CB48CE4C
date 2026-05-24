using System.ComponentModel.DataAnnotations;

namespace TaskManagerAPI.Models
{
    public class TaskItem
    {
        public long Id { get; set; }

        [MaxLength(100)]
        public string Title { get; set; } = "";

        public string Description { get; set; } = "";

        public DateTime DueDate { get; set; }

        [MaxLength(20)]
        public string Priority { get; set; } = "";

        [MaxLength(20)]
        public string Status { get; set; } = "";
    }
}
