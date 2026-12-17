import React from 'react';
import { Route, Routes, Link } from 'react-router-dom';
import ReceiptPage from './ReceiptPage';

function Home() {
  const receipts = [101, 102, 103];  // Example receipt IDs

  return (
    <div>
      <h2>All Receipts</h2>
      <ul>
        {receipts.map(id => (
          <li key={id}>
            <Link to={`/receipt/${id}`}>Receipt #{id}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function App() {
  return (
   
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/receipt/:id" element={<ReceiptPage />} />
      </Routes>
    
  );
}

export default App;
