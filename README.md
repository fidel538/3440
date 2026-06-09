# William Food and Beverages - Ordering System

A modern web-based ordering system for the "William Food and Beverages" restaurant, featuring both customer and admin interfaces.

## Features

### 🛒 Customer Features
- **Browse Menu**: View all available food and beverage items with descriptions and prices
- **Add to Cart**: Easily add items to your shopping cart
- **Manage Orders**: View cart, update quantities, and remove items
- **Place Orders**: Complete checkout with order confirmation
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

### 👨‍💼 Admin Features
- **Manage Menu Items**: Add, edit, and delete food and beverage items
- **Edit Food Details**: Update item names, categories, prices, and descriptions
- **Real-time Updates**: Changes reflect immediately in the customer menu
- **Data Persistence**: All data is saved in browser's local storage

## Design
- **Red Background Theme**: Eye-catching red color scheme (#8b0000, #c41e3a, #dc143c)
- **User-friendly Interface**: Clean, modern design with intuitive navigation
- **Modal Dialogs**: For seamless add/edit and confirmation flows

## Getting Started

1. Open `index.html` in a web browser
2. **As a Customer**: 
   - Browse items in the customer mode (default)
   - Click "Add to Cart" to add items
   - View your cart and adjust quantities
   - Click "Place Order" to complete your purchase

3. **As an Admin**:
   - Click the "Admin" button in the navigation
   - Click "+ Add New Item" to create new menu items
   - Click "Edit" to modify existing items
   - Click "Delete" to remove items from the menu

## File Structure

```
.
├── index.html      # Main HTML file with structure and modals
├── styles.css      # Red-themed styling and responsive design
├── script.js       # JavaScript functionality and data management
└── README.md       # This file
```

## Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with flexbox and grid
- **Vanilla JavaScript**: No dependencies, pure JS functionality
- **localStorage**: Browser-based data persistence

## Data Storage

All data is stored in the browser's `localStorage`:
- Menu items: `williamFoodBeverages`
- Shopping cart: `williamCart`

The system includes default menu items that will populate on first load.

## Default Menu Items

- Classic Hamburger - $8.99
- Cheese Pizza - $12.99
- Coca-Cola - $2.99
- Fresh Salad - $7.99
- Iced Tea - $2.49
- Chocolate Cake - $5.99

## Features Highlights

✅ No backend required - runs entirely in the browser  
✅ Persistent data storage  
✅ Responsive mobile design  
✅ Modal dialogs for better UX  
✅ Real-time cart updates  
✅ Smooth animations and transitions  
✅ Professional red color scheme  

## Browser Compatibility

Works on all modern browsers:
- Chrome
- Firefox
- Safari
- Edge

## Future Enhancements

- User authentication
- Payment integration
- Order history tracking
- Email notifications
- Inventory management
- Multiple restaurant locations support

---

Enjoy using William Food and Beverages! 🍔🍕
