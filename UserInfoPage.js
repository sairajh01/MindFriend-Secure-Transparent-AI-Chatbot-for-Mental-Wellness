import React, { useState, useEffect } from 'react'; // NEW: Import useEffect
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Form.css';

const UserInfoPage = () => {
  const navigate = useNavigate();

  // NEW: State to hold the user's name
  const [userName, setUserName] = useState('');

  const concernsList = ["Anxiety", "Depression", "Stress", "Relationship Issues", "Trauma", "Sleep Problems", "Other"];

  const [formData, setFormData] = useState({
    age: '',
    gender: 'Prefer not to say',
    primaryConcerns: [],
    therapyStatus: 'Not Specified',
    goals: '',
  });

  const { age, gender, primaryConcerns, therapyStatus, goals } = formData;

  // NEW: useEffect hook runs once when the page loads
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return navigate('/login');
        
        const config = { headers: { 'x-auth-token': token } };
        
        // Call our new back-end endpoint
        const res = await axios.get('http://localhost:5001/api/auth/me', config);

        // Set the user's name in the state
        setUserName(res.data.name);
      } catch (error) {
        console.error("Could not fetch user data", error);
      }
    };

    fetchUserData();
  }, [navigate]); // Dependency array

  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    if (checked) {
      setFormData({ ...formData, primaryConcerns: [...primaryConcerns, value] });
    } else {
      setFormData({ ...formData, primaryConcerns: primaryConcerns.filter((c) => c !== value) });
    }
  };

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'Content-Type': 'application/json', 'x-auth-token': token } };
      await axios.put('http://localhost:5001/api/auth/userinfo', formData, config);
      alert('Information saved!');
      navigate('/chat');
    } catch (err) {
      alert('Error saving information.');
      console.error(err);
    }
  };

  return (
    <div className="form-container" style={{maxWidth: '600px'}}>
      {/* NEW: Personalized Welcome Message */}
      <h2>Welcome, {userName}! Let's personalize your profile.</h2>

      <p>This helps us understand your needs better. All information is confidential.</p>
      <form onSubmit={onSubmit}>
        {/* The rest of the form is the same */}
        <div className="form-group">
          <label>Age</label>
          <input type="number" name="age" value={age} onChange={onChange} required />
        </div>
        <div className="form-group">
          <label>Gender</label>
          <select name="gender" value={gender} onChange={onChange}>
            <option value="Prefer not to say">Prefer not to say</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Non-binary">Non-binary</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="form-group">
          <label>What are your primary concerns? (Check all that apply)</label>
          <div className="checkbox-group">
            {concernsList.map((concern) => (
              <label key={concern} className="checkbox-label">
                <input type="checkbox" value={concern} onChange={handleCheckboxChange} />
                {concern}
              </label>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>Have you been in therapy before?</label>
          <select name="therapyStatus" value={therapyStatus} onChange={onChange}>
            <option value="Not Specified">Select an option...</option>
            <option value="Currently in therapy">Currently in therapy</option>
            <option value="Was in therapy before">Was in therapy before</option>
            <option value="Never been in therapy">Never been in therapy</option>
          </select>
        </div>
        <div className="form-group">
          <label>What do you hope to get out of this chat experience?</label>
          <textarea name="goals" value={goals} onChange={onChange} rows="3"></textarea>
        </div>
        <button type="submit">Continue to Chat</button>
      </form>
    </div>
  );
};

export default UserInfoPage;