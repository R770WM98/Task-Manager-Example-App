async function getTaskById(taskId) {
    const response = await fetch(`${window.TASK_API_BASE_URL}/${taskId}`);

    if (!response.ok) {
        if (response.status === 404) {
            return null;
        }

        throw new Error(await response.text());
    }

    const responseText = await response.text();
    return responseText ? JSON.parse(responseText) : null;
}

window.getTaskById = getTaskById;