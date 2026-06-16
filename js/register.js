console.log("hiiiiiiiiiiiiiiiiiii")
// fuction to request for registeing new user
function registerUser() {

    if (!validateForm()) {
        alert('Invalid input! Please check your values.');
        return;
    }

    const newUser = {
        username: document.getElementById('username').value,
        password: document.getElementById('password').value,
        dob: document.getElementById('dob').value,
    };

    // Send a POST request to add the new user
    fetch('/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUser),
    })
        .then(response => response.json())
        .then(data => {
            alert(data.message);


            if (data.success) {
               
                window.location.href = `/login`;
            }
        })
        .catch(error => console.error('Error:', error));

    
}



function validateForm() {

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const dob = document.getElementById('dob').value;

    if (!username || !password || !dob) {
        return false;
    }

    return true;
}
