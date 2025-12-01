// src/App.jsx
import './App.css';
import { Navbar } from './Components/Navbar/Navbar';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Shop } from './Pages/Shop';
import { ShopCategory } from './Pages/ShopCategory';
import { Product } from './Pages/Product';
import { Cart } from './Pages/Cart';
import { LoginSignup } from './Pages/LoginSignup';
import { Footer } from './Components/Footer/Footer';
import man_banner from './Components/Assets/banner_mens.png';
import women_banner from './Components/Assets/banner_women.png';
import kids_banner from './Components/Assets/banner_kids.png';

// Stripe imports
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

// Import your payment and checkout pages
import Payment from './Pages/Payment';
import Checkout from './Pages/Checkout'; // Make sure this is default export in Checkout.jsx
import OrderHistory from './Pages/OrderHistory';
import PlaceOrder from './Pages/PlaceOrder';
import UserDashboard from './Components/UserDashboard/UserDashboard';
import Sidebar from './Components/UserDashboard/Sidebar';
import ForgotPassword from './Pages/ForgotPassword';
import ResetPassword from './Pages/ResetPassword';

const stripePromise = loadStripe(
  'pk_test_51RTzNCFMtWCyVtti1j96SvjDflqMKqAbIJymL0dGl4dDtd8JeG3Dtn7yNfBAv2aDdG3zxLfGBMtI1PFEPuz1o43Q00UUKZTePr'
);

function App() {
  return (
    <div>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/mens" element={<ShopCategory banner={man_banner} category="men" />} />
          <Route path="/womens" element={<ShopCategory banner={women_banner} category="women" />} />
          <Route path="/kids" element={<ShopCategory banner={kids_banner} category="kids" />} />
          <Route path="/product/:productId" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<LoginSignup />} />
          <Route path="/order-history" element={<OrderHistory />} />
          <Route path="/placeorder" element={<PlaceOrder />} />
          <Route path='/userdashboard' element={<UserDashboard />} />
          <Route path='/sidebar' element={<Sidebar />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />
          <Route path='/reset-password/:token' element={<ResetPassword />} />
          {/* Wrap Payment route with Elements for Stripe context */}
          <Route
            path="/payment"
            element={
              <Elements stripe={stripePromise}>
                <Payment />
              </Elements>
            }
          />

          {/* Wrap Checkout route with Elements for Stripe context */}
          <Route
            path="/checkout"
            element={
              <Elements stripe={stripePromise}>
                <Checkout />
              </Elements>
            }
          />
        </Routes>
        <Footer />
      </BrowserRouter>
    </div>
  );
}

export default App;
