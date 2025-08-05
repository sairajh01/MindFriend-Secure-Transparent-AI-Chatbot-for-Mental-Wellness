import React, { useState } from 'react';
import axios from 'axios'; // We will use axios to send data
import './Form.css'; // We will create this file for styling

const SignUpPage = () => {
  // 'useState' is a React Hook to manage data in a component.
  // We create a piece of state called 'formData' to hold the user's input.
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  // Destructure for easier access
  const { name, email, password } = formData;

  // This function runs every time the user types in an input box.
  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // This function runs when the user submits the form.
  const onSubmit = async (e) => {
    e.preventDefault(); // Prevents the browser from refreshing the page

    const newUser = {
      name,
      email,
      password,
    };

    try {
      // Here's where we connect to the back-end!
      const res = await axios.post('http://localhost:5001/api/auth/signup', newUser);

      console.log('Server Response:', res.data); // Should show the token
      alert('Signup successful!');
      // Here you would typically save the token and redirect the user
    } catch (err) {
      console.error('Signup Error:', err.response.data.message);
      alert('Error: ' + err.response.data.message);
    }
  };

  return (
    <div className="form-container">
      <h2>Create Your Account</h2>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={name}
            onChange={onChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={email}
            onChange={onChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={password}
            onChange={onChange}
            minLength="6"
            required
          />
        </div>
        <button type="submit">Sign Up</button>
      </form>
    </div>
  );
};

export default SignUpPage;