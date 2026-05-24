async function deleteTaskService(taskId) {
    const response = await fetch(`${window.TASK_API_BASE_URL}/${taskId}`, {
        method: 'DELETE'
    });

    if (!response.ok) {
        throw new Error(await response.text());
    }

    return true;
}

window.deleteTaskService = deleteTaskService;