async function createTask(task) {
    const response = await fetch(window.TASK_API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(task)
    });

    if (!response.ok) {
        throw new Error(await response.text());
    }

    const responseText = await response.text();
    return responseText ? JSON.parse(responseText) : null;
}

window.createTask = createTask;