
function addReview(artworkId) {
    console.log("artworkId : ", artworkId);
    var reviewInput = document.getElementById('reviewInput');
    var reviewText = reviewInput.value;

    if (reviewText.trim() === '') {
        alert('Please enter a review.');
        return;
    }


    fetch('/addReview', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ artworkId: artworkId, text: reviewText }),
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else if (response.status === 406) {
                throw new Error('User not logged in.');
            } else if (response.status === 460) {
                throw new Error('no reviews found by user in array..');
            } else if (response.status === 500) {
                throw new Error('Internal Server Error.');
            } else if (response.status === 461) {
                throw new Error('Artist can not add review for  own creation');
            } else {
                throw new Error('Unexpected error occurred.');
            }
        })
        .then(data => {
            if (data.success) {
                location.reload();
                alert(data.message);
            } else if (data.error) {
                alert(data.message);
            }


        })
        .catch(error => {
            alert(error.message);
        });

    // Clear the input box
    reviewInput.value = '';
}

function likeArtwork(artworkId) {
    console.log("artworkId : ", artworkId);
    // Send a POST request to add the like
    fetch('/addLike', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ artworkId: artworkId }),
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else if (response.status === 406) {
                throw new Error('User not logged in.');
            } else if (response.status === 460) {
                throw new Error('no likes found by user in array..');
            } else if (response.status === 500) {
                throw new Error('Internal Server Error.');
            } else if (response.status === 461) {
                throw new Error('Artist can not like own creation');
            } else {
                throw new Error('Unexpected error occurred.');
            }
        })
        .then(data => {
            if (data.success) {
                location.reload();
                alert(data.message);
            } else if (data.error) {
                alert(data.message);
            }
        })
        .catch(error => {
            alert(error.message);
        });
}

function dislikeArtwork(artworkId) {
    // Send a PUT request to remove the like
    fetch(`/removeLike/${artworkId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ artworkId: artworkId }),
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else if (response.status === 406) {
                throw new Error('User not logged in.');
            } else if (response.status === 460) {
                throw new Error('no likes found by user in array..');
            } else if (response.status === 500) {
                throw new Error('Internal Server Error.');
            } else if (response.status === 461) {
                throw new Error('Artist can not like own creation');
            } else {
                throw new Error('Unexpected error occurred.');
            }
        })
        .then(data => {
            if (data.success) {
                location.reload();
                alert(data.message);
            } else if (data.error) {
                alert(data.message);
            }
        })
        .catch(error => {
            // Show an alert on the webpage
            alert(error.message);
        });
}
function removeReview(artworkId) {
    // Send a PUT request to remove the like
    fetch(`/removeReview/${artworkId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ artworkId: artworkId }),
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else if (response.status === 406) {
                throw new Error('User not logged in.');
            } else if (response.status === 460) {
                throw new Error('no reviews found by user in array..');
            } else if (response.status === 500) {
                throw new Error('Internal Server Error.');
            } else if (response.status === 461) {
                throw new Error('Artist can not like own creation');
            } else {
                throw new Error('Unexpected error occurred.');
            }
        })
        .then(data => {
            if (data.success) {
                location.reload();
                alert(data.message);
            } else if (data.error) {
                alert(data.message);
            }
        })
        .catch(error => {

            alert(error.message);
        });
}