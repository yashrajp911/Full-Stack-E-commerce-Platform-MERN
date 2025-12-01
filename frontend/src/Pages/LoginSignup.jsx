import React, { useState } from 'react'
import './CSS/LoginSignup.css'
import { Link } from 'react-router-dom';

export const LoginSignup = () => {

    const [state, setState] = useState("Login");

    const [formData, setFormData] = useState({
        username: "",
        password: "",
        email: ""
    })

    const changeHandler = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const login = async () => {
        console.log("Login Function Executed", formData);
        try {
            const response = await fetch("http://localhost:4000/api/users/login", {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                alert(errorData.message || errorData.errors || "Login failed");
                return;
            }

            const responseData = await response.json();

            if (responseData.success) {
                localStorage.setItem('auth-token', responseData.token);
                window.location.replace("/");
            } else {
                alert(responseData.errors || "Login failed");
            }
        } catch (error) {
            alert("An error occurred. Please try again later.");
            console.error("Login error:", error);
        }
    }

    const signup = async () => {
        console.log("Signup Function Executed", formData);
        try {
            const response = await fetch("http://localhost:4000/api/users/signup", {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                alert(errorData.message || errorData.errors || "Signup failed");
                return;
            }

            const responseData = await response.json();

            if (responseData.success) {
                localStorage.setItem('auth-token', responseData.token);
                window.location.replace("/");
            } else {
                alert(responseData.errors || "Signup failed");
            }
        } catch (error) {
            alert("An error occurred. Please try again later.");
            console.error("Signup error:", error);
        }
    }

    return (
        <div className="loginsignup">
            <div className="loginsignup-container">
                <h1>{state}</h1>
                <div className="loginsignup-fields">
                    {state === "Sign Up" ? <input name='username' value={formData.username} onChange={changeHandler} type="text" placeholder='Name' /> : <></>}
                    <input name='email' value={formData.email} onChange={changeHandler} type="email" placeholder='abc@gmail.com' />
                    <input name='password' value={formData.password} onChange={changeHandler} type="password" placeholder='********' />
                </div>
                <button onClick={() => { state === "Login" ? login() : signup() }} >Continue</button>
                {state === "Sign Up"
                    ? <p className='loginsignup-login'>Already have an account ? <span onClick={() => { setState("Login") }}>Login here</span></p>
                    : <p className='loginsignup-login'>Create an account ? <span onClick={() => { setState("Sign Up") }}>Click here</span></p>
                }
                <div className="loginsignup-agree">
                    <input type="checkbox" name='' id='' />
                    <p>By continuing, I agree to the Terms of Use & Privacy policy</p>
                </div>
                <p>
                    Forgot password? <Link to="/forgot-password">Reset here</Link>
                </p>
            </div>
        </div>
    )
}
