# ConnectNow

Your Privately Encrypted, Discovery-Driven Social Hub.

## 🚀 Features

- **Ephemeral & Rich Messaging**: Secure, end-to-end encrypted messaging with support for multimedia content and self-destructing messages
- **Interest & Location-Based Discovery**: AI-powered discovery engine to find and connect with individuals and groups based on shared interests
- **Creator Monetization Tools**: Features enabling creators to monetize their content and community engagement
- **Integrated P2P Payments**: Seamless peer-to-peer payment system allowing users to tip and send money within conversations
- **AI Summarization**: Utilize AI to summarize long conversations and important messages

## 🛠 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Real-time subscriptions, Authentication)
- **Authentication**: Privy (Web3 + traditional auth)
- **Payments**: Stripe (fiat) + Turnkey (crypto/USDC on Base)
- **AI**: OpenAI API (GPT-4)
- **Storage**: Pinata (IPFS)
- **Onchain Data**: Airstack API
- **State Management**: React Context + Custom Hooks

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/vistara-apps/this-is-a-8643.git
   cd this-is-a-8643
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your actual API keys
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔧 Environment Variables

The following environment variables are required:

### Core Services
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key
- `VITE_PRIVY_APP_ID` - Your Privy application ID

### AI & Content
- `VITE_OPENAI_API_KEY` - OpenAI API key for AI features

### Payments & Wallets
- `VITE_TURNKEY_API_BASE_URL` - Turnkey API base URL
- `VITE_TURNKEY_ORGANIZATION_ID` - Your Turnkey organization ID
- `VITE_STRIPE_PUBLISHABLE_KEY` - Stripe publishable key

### Storage & Data
- `VITE_PINATA_API_KEY` - Pinata API key
- `VITE_PINATA_SECRET_API_KEY` - Pinata secret key
- `VITE_PINATA_JWT` - Pinata JWT token
- `VITE_AIRSTACK_API_KEY` - Airstack API key

See `.env.example` for the complete list with descriptions.

## 🏗 Project Structure

```
src/
├── components/          # React UI components
│   ├── AppShell.jsx    # Main app layout
│   ├── ChatView.jsx    # Chat interface
│   ├── DiscoveryView.jsx # User/group discovery
│   ├── ProfileView.jsx # User profile
│   └── OnboardingView.jsx # User onboarding
├── services/           # API services and integrations
│   ├── supabase.js     # Database operations
│   ├── privy.js        # Authentication
│   ├── openai.js       # AI features
│   ├── turnkey.js      # Wallet management
│   ├── airstack.js     # Onchain data
│   ├── pinata.js       # IPFS storage
│   └── stripe.js       # Fiat payments
├── contexts/           # React contexts for state management
│   ├── UserContext.jsx # User state & profile
│   └── MessagingContext.jsx # Real-time messaging
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
└── styles/             # CSS and styling
```

## 🔄 Core Services Integration

### 1. Authentication (Privy)
- Multi-modal authentication (email, social, wallet)
- Embedded wallet creation
- Session management
- Privacy controls

### 2. Database (Supabase)
- Real-time messaging
- User profiles and groups
- Payment transactions
- Content moderation

### 3. AI Features (OpenAI)
- Conversation summarization
- Content moderation
- Smart reply suggestions
- Interest analysis

### 4. Payments
- **Fiat**: Stripe for traditional payments
- **Crypto**: Turnkey for USDC on Base chain
- Creator monetization
- P2P transfers

### 5. Storage (Pinata/IPFS)
- Decentralized media storage
- Content addressing
- Multimedia optimization
- Metadata management

### 6. Onchain Data (Airstack)
- User profile enrichment
- Interest-based matching
- Social connections
- Creator analytics

## 🚀 Key Features Implementation

### Real-time Messaging
- WebSocket connections via Supabase
- Message encryption and ephemeral messages
- Media file support with IPFS storage
- Smart reply suggestions

### Discovery Engine
- AI-powered interest matching
- Onchain activity analysis
- Social graph connections
- Location-based discovery (optional)

### Creator Tools
- Monetization analytics
- Tip collection (fiat + crypto)
- Subscriber management
- Content performance tracking

### Payment System
- Dual payment rails (fiat + crypto)
- Gasless transactions for better UX
- Automatic fee calculation
- Transaction monitoring

## 🔒 Security & Privacy

- End-to-end encryption for messages
- Client-side key generation
- Privacy-first authentication
- Content moderation with AI
- Secure payment processing

## 📱 User Experience

- Progressive Web App (PWA) ready
- Responsive design for all devices
- Real-time notifications
- Offline message queuing
- Smooth animations and transitions

## 🧪 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run test` - Run tests (when implemented)

### Development Workflow

1. **Feature Development**: Create feature branches from `main`
2. **Testing**: Test with mock data when API keys aren't available
3. **Integration**: All services include fallback mock implementations
4. **Deployment**: Build optimized for production deployment

## 🌐 Deployment

The app is configured for deployment on:
- Vercel (recommended)
- Netlify
- Any static hosting service

Environment variables must be configured in your deployment platform.

## 📄 License

This project is part of the ConnectNow application suite.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For questions or support, please refer to the project documentation or create an issue in the repository.
