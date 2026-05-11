import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createOrder } from '../api/orderApi';

export default function Checkout() {
  const { cartItems, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState({
    name: '', phone: '', country: '', city: '', street: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const orderData = {
        items: cartItems.map(item => ({ productId: item.productId, quantity: item.quantity })),
        shippingName: address.name,
        shippingPhone: address.phone,
        shippingCountry: address.country,
        shippingCity: address.city,
        shippingStreet: address.street
      };
      await createOrder(orderData);
      clearCart();
      navigate('/account');
    } catch (err) {
      alert('Checkout failed');
    }
  };

  return (
    <>
      <h1>Checkout</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Name" onChange={e => setAddress(a => ({...a, name: e.target.value}))} required />
        <input placeholder="Phone" onChange={e => setAddress(a => ({...a, phone: e.target.value}))} required />
        <input placeholder="Country" onChange={e => setAddress(a => ({...a, country: e.target.value}))} required />
        <input placeholder="City" onChange={e => setAddress(a => ({...a, city: e.target.value}))} required />
        <input placeholder="Street" onChange={e => setAddress(a => ({...a, street: e.target.value}))} required />
        <button type="submit">Place Order</button>
      </form>
    </>
  );
}
