async function updateTasksList(id, updatedTask) {
    const response = await fetch(`${window.TASK_API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedTask)
    });

    if (!response.ok) {
        throw new Error(await response.text());
    }

    const responseText = await response.text();
    return responseText ? JSON.parse(responseText) : null;
}

window.updateTasksList = updateTasksList;