async function loadTaskList() {
    const response = await fetch(window.TASK_API_BASE_URL);

    if (!response.ok) {
        throw new Error(await response.text());
    }

    if (response.status === 204) {
        return [];
    }

    const responseText = await response.text();
    if (!responseText.trim()) {
        return [];
    }

    return JSON.parse(responseText);
}

window.loadTaskList = loadTaskList;