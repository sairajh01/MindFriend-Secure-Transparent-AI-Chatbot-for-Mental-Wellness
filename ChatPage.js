import React, { useState, useEffect } from 'react';
import axios from 'axios'; // We will use axios to communicate with our Node.js server
import './ChatPage.css';

const ChatPage = () => {
  // State to hold the array of message objects
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! I am your personal mental health assistant. How are you feeling today?',
      xai: 'This is a pre-defined welcome message to initiate the conversation.' // Add XAI for welcome message
    },
  ]);
  
  // State to hold the text in the input box
  const [currentMessage, setCurrentMessage] = useState('');
  
  // State to show if the bot is "thinking"
  const [isLoading, setIsLoading] = useState(false);

  // This function runs when the user submits a message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    const messageText = currentMessage.trim();
    if (!messageText) return;

    // 1. Create the user's message and add it to the chat window immediately
    const userMessage = {
      sender: 'user',
      text: messageText,
    };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setCurrentMessage(''); // Clear the input box
    setIsLoading(true); // Show a "typing..." indicator

    try {
      // 2. Get the authentication token from local storage
      const token = localStorage.getItem('token');
      if (!token) {
        // Handle case where user is not logged in
        throw new Error('No authentication token found. Please log in.');
      }
      
      // 3. Set up the authorization headers for the request
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token, // Send the token to the protected route
        },
      };

      // 4. Send the user's message to our Node.js back-end endpoint
      const res = await axios.post(
        'http://localhost:5001/api/chat/message',
        { message: messageText },
        config
      );

      // 5. The server will return the AI's full response. Create the bot's message object.
      const botResponse = {
        sender: 'bot',
        text: res.data.response_text,
        tag: res.data.predicted_tag,    // Store the predicted tag
        xai: res.data.xai_explanation, // Store the XAI explanation
      };
      
      // 6. Add the AI's response to the chat window
      setMessages((prevMessages) => [...prevMessages, botResponse]);

    } catch (err) {
      // Handle errors (e.g., server down, not authorized)
      const errorMessage = {
        sender: 'bot',
        text: err.response?.data?.response_text || "I'm sorry, something went wrong. Please try again.",
        xai: 'An error occurred while trying to get a response from the server.',
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false); // Hide the "typing..." indicator
    }
  };

  // This effect scrolls the chat window to the bottom whenever a new message is added
  useEffect(() => {
    const messagesArea = document.querySelector('.messages-area');
    if (messagesArea) {
      messagesArea.scrollTop = messagesArea.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="chat-container">
      <div className="chat-window">
        <div className="messages-area">
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.sender === 'user' ? 'sent' : 'received'}`}>
              {msg.text}
              {/* Optionally display the XAI explanation for bot messages */}
              {msg.sender === 'bot' && <div className="xai-tooltip">XAI: {msg.xai}</div>}
            </div>
          ))}
          {/* Show a "typing" indicator when the bot is processing */}
          {isLoading && (
            <div className="message received typing-indicator">
              <span></span><span></span><span></span>
            </div>
          )}
        </div>
        
        <form className="input-area" onSubmit={handleSendMessage}>
          <input
            type="text"
            placeholder="Type your message here..."
            value={currentMessage}
            onChange={(e) => setCurrentMessage(e.target.value)}
            disabled={isLoading} // Disable input while bot is typing
          />
          <button type="submit" disabled={isLoading}>Send</button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;