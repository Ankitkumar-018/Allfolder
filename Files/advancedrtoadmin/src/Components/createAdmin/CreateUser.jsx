import { useState } from 'react';
import axios from 'axios';
import './CreateUser.css';

// Import these icons or replace with your preferred icon library
// If you don't have any icon library, you can remove the icon elements
const CheckCircle = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>;
const User = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="5"></circle><path d="M20 21a8 8 0 1 0-16 0"></path></svg>;
const Lock = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
const AlertCircle = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg>;
const ArrowRight = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>;

const CreateUser = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [selectedStates, setSelectedStates] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const states = [
        // "AndhraPradesh",
        "BIHAR",
        // "Chhattisgarh",
        // "Gujrat",
        // "HimachalPradesh",
        "RAJASTHAN",
       "MAHARASHTRA",
        "HARYANA",
        "JHARKHAND",
        // "Karnataka",
        // "Kerala",
        "MADHYAPRADESH",
        // "Maharashtra",
        // "Odisha",
        "PUNJAB",
        // "RAJASTHAN",
        // "Tamilnadu",
        "UTTARPRADESH",
        "UTTARAKHAND"
    ];

    const handleUsernameChange = (e) => setUsername(e.target.value);
    const handlePasswordChange = (e) => setPassword(e.target.value);

    // Toggle state selection
    const toggleState = (state) => {
        setSelectedStates(prev => 
            prev.includes(state) 
                ? prev.filter(s => s !== state) 
                : [...prev, state]
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        
        if (selectedStates.length === 0) {
            setError('Please select at least one state');
            return;
        }

        const newUser = {
            username,
            password,
            states: selectedStates
        };

        setIsLoading(true);
        
        // Make API call
        // https://testrepoclient.onrender.com/vechile/createVehicle
        axios.post('https://testrepoclient.onrender.com/user/createUser', newUser)
            .then(() => {
                setSuccess('User created successfully');
                setUsername('');
                setPassword('');
                setSelectedStates([]);
            })
            .catch(error => {
                console.error('There was an error creating the user:', error);
                setError('Error creating user. Please try again.');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    return (
        <div className="create-user-container">
            <div className="create-user-card">
                <div className="card-header">
                    <h1>Create New User</h1>
                    <p>Enter details to register a new user</p>
                </div>
                
                {error && (
                    <div className="error-message">
                        <AlertCircle />
                        <span>{error}</span>
                    </div>
                )}
                
                {success && (
                    <div className="success-message">
                        <CheckCircle />
                        <span>{success}</span>
                    </div>
                )}
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="username">Username</label>
                        <div className="input-container">
                            <span className="input-icon">
                                <User />
                            </span>
                            <input
                                type="text"
                                id="username"
                                value={username}
                                onChange={handleUsernameChange}
                                placeholder="Enter username"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="input-container">
                            <span className="input-icon">
                                <Lock />
                            </span>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={handlePasswordChange}
                                placeholder="Enter password"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Select States <span className="label-hint">(Select multiple)</span></label>
                        <div className="states-container">
                            {states.map(state => (
                                <div 
                                    key={state}
                                    onClick={() => toggleState(state)}
                                    className={`state-item ${selectedStates.includes(state) ? 'selected' : ''}`}
                                >
                                    <div className={`checkbox ${selectedStates.includes(state) ? 'checked' : ''}`}>
                                        {selectedStates.includes(state) && <CheckCircle />}
                                    </div>
                                    <span>{state}</span>
                                </div>
                            ))}
                        </div>
                        <div className="states-count">
                            Selected: {selectedStates.length} state{selectedStates.length !== 1 ? 's' : ''}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className={`submit-button ${isLoading ? 'loading' : ''}`}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <div className="button-loading">
                                Processing...
                            </div>
                        ) : (
                            <div className="button-content">
                                Create User
                                <ArrowRight />
                            </div>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateUser;