# FinBoard - Customizable Finance Dashboard

A comprehensive, customizable finance dashboard that allows users to build their own real-time finance monitoring dashboard by connecting to various financial APIs and displaying real-time data through customizable widgets.

## 🚀 Features

### 1. Widget Management System
- **Add Widgets**: Create new finance data widgets with different types:
  - **Finance Cards**: Watchlist, Market Gainers, Performance Data, Financial Data
  - **Stock Charts**: Line and Candlestick charts with Daily/Weekly/Monthly intervals
  - **Stock Tables**: Paginated stock lists with search and filtering
- **Remove Widgets**: Easy deletion of unwanted widgets
- **Rearrange Layout**: Drag-and-drop functionality to reorganize widget positions
- **Widget Configuration**: Comprehensive configuration panel for each widget

### 2. API Integration & Data Handling
- **Dynamic Data Mapping**: Explore API responses and select specific fields to display
- **Real-time Updates**: Automatic data refresh with configurable intervals
- **Data Caching**: Intelligent caching system to optimize API calls
- **Mock Data Support**: Built-in mock data for development and testing

### 3. User Interface & Experience
- **Customizable Widgets**: Each widget displays as a finance card with editable titles
- **Responsive Design**: Fully responsive layout supporting multiple screen sizes
- **Loading & Error States**: Comprehensive handling of loading, error, and empty data states
- **Dark/Light Theme**: Dynamic theme switching with seamless transitions

### 4. Data Persistence
- **Redux State Management**: Robust state management with Redux Toolkit
- **Session Persistence**: Widget configurations and dashboard layouts persist across sessions
- **Configuration Backup**: Export/import functionality for dashboard configurations

### 5. Advanced Widget Features
- **Field Selection Interface**: Interactive configuration for choosing display fields
- **Custom Formatting**: Support for different data formats (currency, percentage, etc.)
- **Widget Naming**: User-defined widget titles and descriptions
- **API Endpoint Management**: Easy switching between different API endpoints per widget

## 🛠️ Technology Stack

- **Frontend Framework**: Next.js 15 with React 19
- **Styling**: Tailwind CSS with custom design system
- **State Management**: Redux Toolkit for complex application state
- **Data Visualization**: Recharts for interactive charts
- **Drag & Drop**: @dnd-kit for widget reordering
- **UI Components**: Radix UI primitives with custom styling
- **Type Safety**: Full TypeScript support

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd finboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### Widget Types

#### Finance Cards
- **Watchlist**: Display multiple stocks with real-time prices and changes
- **Market Gainers**: Show top performing stocks
- **Performance Data**: Individual stock performance metrics
- **Financial Data**: Key financial ratios and metrics

#### Stock Charts
- **Line Charts**: Simple price trend visualization
- **Candlestick Charts**: OHLC data with volume
- **Time Intervals**: Daily, Weekly, Monthly data views

#### Stock Tables
- **Searchable**: Filter stocks by symbol or company name
- **Paginated**: Configurable items per page
- **Customizable Columns**: Choose which data fields to display

### API Configuration
- **Refresh Intervals**: 10 seconds to 10 minutes
- **Custom Endpoints**: Configure API URLs for each widget
- **Field Mapping**: Select specific data fields from API responses
- **Error Handling**: Graceful fallback to mock data

## 🎨 Customization

### Adding New Widget Types
1. Extend the `WidgetConfig` interface in `lib/types/dashboard.ts`
2. Add widget type to the `Widget` interface
3. Implement the widget component in `app/components/widgets/`
4. Update the `renderWidget` function in `DashboardGrid.tsx`

### Styling
- Uses Tailwind CSS with custom CSS variables
- Dark/light theme support with CSS custom properties
- Responsive design with mobile-first approach

### State Management
- Redux store with slices for different features
- Persistent state with browser storage
- Optimistic updates for better UX

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Configure build settings:
   - Build Command: `npm run build`
   - Output Directory: `.next`
3. Deploy automatically on push to main branch

### Netlify
1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `.next`

### AWS/Other Platforms
1. Build the application: `npm run build`
2. Deploy the `.next` folder to your hosting platform
3. Configure environment variables as needed

## 🔒 Security Considerations

- API keys should be stored in environment variables
- Implement rate limiting for API calls
- Validate user inputs and API responses
- Use HTTPS in production

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support or questions:
- Create an issue in the GitHub repository
- Check the documentation
- Review the code examples

## 🔮 Future Enhancements

- **Real-time WebSocket Support**: Live data updates
- **Dashboard Templates**: Pre-built dashboard configurations
- **Advanced Analytics**: Technical indicators and analysis tools
- **Mobile App**: React Native companion app
- **API Marketplace**: Third-party API integrations
- **Collaboration**: Share dashboards with team members

---

Built with ❤️ using Next.js, React, and modern web technologies.
