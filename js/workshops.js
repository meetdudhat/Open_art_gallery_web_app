

// fuction to request for get enrolled in workshop
function enroll(workshopId) {
    console.log("workshopId : ", workshopId);
    fetch('/workshops', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ workshopId }),
    })
        .then(response => response.json())
        .then(data => {
            alert(data.message);

            // Refresh the page after successful enrollment
            if (data.success) {
                location.reload();
            }
        })
        .catch(error => console.error('Error:', error));
}

