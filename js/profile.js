
// fuction to request for change in user typr
function changeUserType(currentType) {
    let newType = '';
    if (currentType == 'patron') {
        newType = 'artist'
    } else if (currentType == 'artist') {
        newType = 'patron'
    }
    fetch(`/changeUserType`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newType: newType }),
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else if (response.status === 406) {
                throw new Error('User not logged in.');
            } else if (response.status === 460) {
                throw new Error('Failed to update user type.');
            } else if (response.status === 500) {
                throw new Error('Internal Server Error.');
            } else {
                throw new Error('Unexpected error occurred.');
            }
        })
        .then(data => {
            if (data.success) {
                location.reload();
                alert(data.message);
                return true;
            } else if (data.error) {
                alert(data.message);
                return false;
            }
        })
        .catch(error => {
            // Show an alert on the webpage
            alert(error.message);
            return false;
        });

}




// fucation for adding art work 
function addArtwork(userType) {
    const artworkTitle = document.getElementById('artworkTitle').value;
    //const artworkArtist = document.getElementById('artworkArtist').value;
    const artworkYear = document.getElementById('artworkYear').value;
    const artworkCategory = document.getElementById('artworkCategory').value;
    const artworkMedium = document.getElementById('artworkMedium').value;
    const artworkDescription = document.getElementById('artworkDescription').value;
    const artworkPoster = document.getElementById('artworkPoster').value;
    console.log("in artwork");
    const form = document.getElementById('addArtworkForm');
    if (!isFormValid(form)) {
        alert('Please fill out all the fields.');
        return;
    }


    const artworkData = {
        Title: artworkTitle,
        //Artist: artworkArtist,
        Year: artworkYear,
        Category: artworkCategory,
        Medium: artworkMedium,
        Description: artworkDescription,
        Poster: artworkPoster,
    };
    console.log("in artwork 1 : ", artworkData);
    fetch('/addArtwork', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            Title: artworkTitle,
            Year: artworkYear,
            Category: artworkCategory,
            Medium: artworkMedium,
            Description: artworkDescription,
            Poster: artworkPoster
        }),
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else if (response.status === 406) {
                throw new Error('User not logged in.');
            } else if (response.status === 460) {
                throw new Error('Failed to update artwork.');
            } else if (response.status === 500) {
                throw new Error('Internal Server Error.');
            } else {
                throw new Error('Unexpected error occurred.');
            }
        })
        .then(data => {
            if (data.success) {
                alert(data.message);
                if (userType == 'patron') {
                    changeUserType('patron');
                }
                location.reload();
            } else if (data.error) {
                alert(data.message);
            }
        })
        .catch(error => {
            console.error('Error:', error);
        });


}

function addWorkshop(userType) {
    const workshopName = document.getElementById('workshopName').value;
    const workshopTime = document.getElementById('workshopTime').value;
    const workshopMinAge = document.getElementById('workshopMinAge').value;
    const workshopMaxAge = document.getElementById('workshopMaxAge').value;
    const form = document.getElementById('addWorkshopForm');
    if (!isFormValid(form)) {
        alert('Please fill in all fields.');
        return;
    }

    const workshopData = {
        name: workshopName,
        time: workshopTime,
        minAge: workshopMinAge,
        maxAge: workshopMaxAge,
    };

    if (userType == 'patron') {
        alert('patron can not add workshop');
        return;
    } else {
        fetch('/addWorkshop', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: workshopName,
                time: workshopTime,
                minAge: workshopMinAge,
                maxAge: workshopMaxAge
            }),
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    location.reload();
                    alert(data.message);
                } else {
                    alert(data.message);
                }
            })
            .catch(error => {
                // Show an alert on the webpage
                alert('Error: ' + error.message);
            });
    }

}

function isFormValid(form) {
    // Check if all input fields in the form are filled
    const inputs = form.querySelectorAll('input');
    return Array.from(inputs).every(input => input.value.trim() !== '');
}
