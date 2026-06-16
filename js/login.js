

function loginUser() {

    if (!validateForm()) {
        alert('Invalid input! Please check your values.');
        return;
    }
    else {

        let uname = document.getElementById('username').value;
        let pass = document.getElementById('password').value;
        let loginUser = `{"username":"${uname}", "password":"${pass}"}`;
        console.log(loginUser);
        fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: loginUser,
        })
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else if (response.status === 406) {
                    throw new Error('User already logged in');
                } else if (response.status === 500) {
                    throw new Error('Internal Server Error.');
                } else if (response.status === 400) {
                    throw new Error('Incorrect username and password or user not registered');
                } else {
                    throw new Error('Unexpected error occurred.');
                }

            })
            .then(data => {
                console.log('message :', data.message)
                console.log('Received response:', data);
                alert(data.message);


                if (data.success) {

                    console.log("Redirecting to /artworks");
                    window.location.href = `/artworks`;
                }
            })
            .catch(error => {
                alert(error.message);
            });
    }

}

function validateForm() {

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;


    if (!username || !password) {
        return false;
    }

    return true;
}
