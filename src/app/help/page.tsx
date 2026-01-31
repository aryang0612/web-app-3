'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Book, 
  MessageCircle, 
  PlayCircle, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Zap,
  ArrowRight,
  X,
  Send,
  Sparkles
} from 'lucide-react';
import FloatingAIOrb from '../../components/FloatingAIOrb';
import NavigationBar from '../../components/NavigationBar';
import SmartSearchBar from '../../components/SmartSearchBar';
import { useTheme } from '../../context/ThemeContext';

// Interfaces
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [showChatbot, setShowChatbot] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [typedText, setTypedText] = useState('');
  const { theme } = useTheme();

  const isDarkMode = theme === 'dark';
  const fullText = "Need help? You're in the right place.";

  // Typing animation effect
  useEffect(() => {
    let currentIndex = 0;
    let typingInterval: NodeJS.Timeout;
    setTypedText('');
    
    // Start typing after a brief delay
    const startDelay = setTimeout(() => {
      typingInterval = setInterval(() => {
        if (currentIndex <= fullText.length) {
          setTypedText(fullText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
        }
      }, 70); // Slightly slower for dramatic effect
    }, 400); // 400ms delay before typing starts

    return () => {
      clearTimeout(startDelay);
      if (typingInterval) clearInterval(typingInterval);
    };
  }, [fullText]);

  // FAQ data
  const faqData: FAQItem[] = [
    {
      id: '1',
      question: 'How do I upload my bank statements?',
      answer: 'You can upload bank statements in CSV, PDF, or Excel format. Simply drag and drop your files or click the upload button on the dashboard. Our AI will automatically detect the format and process the transactions.',
      category: 'Getting Started'
    },
    {
      id: '2',
      question: 'What file formats are supported?',
              answer: 'Accrued supports CSV, PDF, Excel (.xlsx, .xls), and most common bank statement formats. We also support QIF, OFX, and other financial data formats.',
      category: 'File Upload'
    },
    {
      id: '3',
      question: 'How accurate is the AI categorization?',
      answer: 'Our AI achieves 95%+ accuracy in transaction categorization. It learns from your corrections and becomes more accurate over time. You can always review and adjust categories before exporting.',
      category: 'AI Features'
    },
    {
      id: '4',
      question: 'Can I export to my accounting software?',
      answer: 'Yes! We support direct exports to QuickBooks, Xero, Sage, and other major accounting platforms. You can also export as CSV, Excel, or PDF for manual import.',
      category: 'Export & Integration'
    },
    {
      id: '5',
      question: 'Is my financial data secure?',
      answer: 'Absolutely. We use bank-level encryption (AES-256), secure cloud storage, and never store your login credentials. All data is processed in compliance with SOC 2 and GDPR standards.',
      category: 'Security'
    },
    {
      id: '6',
      question: 'What is keyword management?',
      answer: 'Keyword management allows you to create custom rules for transaction categorization. Set up keywords like "Starbucks" to automatically categorize as "Office Expenses" for faster processing.',
      category: 'AI Features'
    },
    {
      id: '7',
      question: 'How do I generate financial reports?',
      answer: 'Navigate to the Reports section to generate Profit & Loss, Balance Sheet, and Cash Flow statements. You can customize date ranges, apply filters, and export reports in multiple formats.',
      category: 'Reports'
    },
    {
      id: '8',
      question: 'Can I undo AI categorizations?',
      answer: 'Yes, you can review and modify all AI categorizations before finalizing. Use the bulk edit feature to quickly adjust multiple transactions at once.',
      category: 'AI Features'
    }
  ];

  const quickAccessItems = [
    {
      icon: Book,
      title: 'User Guide',
      description: 'Step-by-step tutorials to get you started',
      action: () => window.open('/docs', '_blank'),
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: MessageCircle,
      title: 'Contact Support',
      description: 'Get help from our expert team',
      action: () => setShowChatbot(true),
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: PlayCircle,
      title: 'Watch Tutorials',
      description: 'Video guides and demos',
      action: () => {},
      color: 'from-green-500 to-teal-500',
      comingSoon: true
    },
    {
      icon: HelpCircle,
      title: 'FAQ',
      description: 'Find answers to common questions',
      action: () => document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' }),
      color: 'from-orange-500 to-red-500'
    }
  ];

  const filteredFAQs = faqData.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          conversationHistory: messages.map(m => ({
            role: m.role,
            content: m.content
          }))
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();

        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: data.response,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again or contact support.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div 
      className="min-h-screen transition-colors duration-300 help-page"
      style={{ 
        backgroundColor: 'var(--theme-bg-primary)',
        fontFamily: 'Poppins, -apple-system, BlinkMacSystemFont, sans-serif'
      }}
    >
      <NavigationBar activeSection="help" />
      
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative pt-20 pb-16 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 via-blue-600/20 to-cyan-600/20 dark:from-purple-600/30 dark:via-blue-600/30 dark:to-cyan-600/30" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center space-x-2 bg-white/10 dark:bg-gray-800/20 backdrop-blur-sm border border-white/20 dark:border-gray-700/40 rounded-full px-6 py-3 mb-8"
          >
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span className="text-sm font-medium text-gray-800 dark:text-white">
              Powered by AI
            </span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-gray-900 dark:text-white min-h-[1.2em]"
          >
            <span>
              {typedText.includes("You're") ? (
                <>
                  {typedText.split("You're")[0]}
                  <span className="bg-gradient-to-r from-purple-500 to-cyan-500 bg-clip-text text-transparent">
                    You're{typedText.split("You're")[1] || ''}
                  </span>
                </>
              ) : (
                typedText
              )}
            </span>
            {typedText.length < fullText.length && (
              <span className="inline-block w-1 h-12 bg-current ml-1 animate-pulse" />
            )}
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-xl md:text-2xl mb-12 max-w-3xl mx-auto text-gray-600 dark:text-gray-300"
          >
            Everything you need to master Accrued and streamline your financial workflows.
          </motion.p>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="max-w-2xl mx-auto relative"
          >
            <SmartSearchBar 
              placeholder="Search help articles, FAQs, tutorials... ⌘K"
              onSearch={(query) => setSearchQuery(query)}
              className="w-full"
            />
          </motion.div>
              </div>
      </motion.section>

      {/* Quick Access Panel */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {quickAccessItems.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className={`relative group cursor-pointer ${item.comingSoon ? 'opacity-70' : ''}`}
                onClick={item.action}
              >
                <div className="relative p-6 rounded-2xl backdrop-blur-lg border shadow-xl transition-all duration-300 group-hover:shadow-2xl bg-white/80 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 group-hover:bg-white/90 dark:group-hover:bg-gray-800/70">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${item.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                    {item.title}
                    {item.comingSoon && (
                      <span className="ml-2 text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full">
                        Soon
                        </span>
                    )}
                      </h3>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {item.description}
                  </p>
                  
                  <ArrowRight className="w-5 h-5 mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-gray-500 dark:text-gray-400" />
                              </div>
              </motion.div>
            ))}
          </motion.div>
                              </div>
      </section>

      {/* FAQ Section */}
      <section id="faq-section" className="py-16">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold tracking-tight mb-4 text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Quick answers to common questions about Accrued
            </p>
          </motion.div>

          <div className="space-y-4">
            {filteredFAQs.map((faq, index) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.9 + index * 0.05 }}
                className="rounded-xl backdrop-blur-sm border transition-all duration-300"
          style={{ 
            backgroundColor: 'var(--theme-bg-primary)',
            borderColor: 'var(--theme-border)'
          }}
              >
                <button
                  onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                  className="w-full p-6 text-left flex items-center justify-between group"
                >
                  <h3 className="text-lg font-semibold pr-4 text-gray-900 dark:text-white">
                    {faq.question}
                      </h3>
                  <div className="flex-shrink-0">
                    {expandedFAQ === faq.id ? (
                      <ChevronUp className="w-5 h-5 transition-transform duration-300 text-gray-500 dark:text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 transition-transform duration-300 text-gray-500 dark:text-gray-400" />
                    )}
                          </div>
                </button>
                
                <AnimatePresence>
                  {expandedFAQ === faq.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6">
                        <div className="w-full h-px mb-4 bg-gray-200 dark:bg-gray-700" />
                        <p className="leading-relaxed text-gray-600 dark:text-gray-300">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
                          </div>
                        </div>
      </section>

      {/* Live Support Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.0 }}
            className={`text-center p-8 rounded-2xl backdrop-blur-lg border ${
              isDarkMode 
                ? 'bg-gray-800/50 border-gray-700' 
                : 'bg-white/80 border-gray-200'
            }`}
          >
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageCircle className="w-8 h-8 text-white" />
                    </div>

            <h2 className={`text-2xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Still stuck? We'll help you personally.
            </h2>
            
            <p className={`text-lg mb-8 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Our support team is here to help you succeed with Accrued
            </p>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowChatbot(true)}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25"
            >
              <Zap className="w-5 h-5" />
              <span>Start Live Chat</span>
            </motion.button>
            
            <p className={`text-sm mt-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Average response time: 2 minutes
            </p>
          </motion.div>
                          </div>
      </section>

      {/* Floating Chat Avatar */}
      <AnimatePresence>
        {!showChatbot && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.3, delay: 1.5 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <FloatingAIOrb 
              onActivate={() => setShowChatbot(true)}
              className=""
              chatMode={true}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Modal */}
      <AnimatePresence>
        {showChatbot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md h-[600px] rounded-2xl backdrop-blur-lg border shadow-xl flex flex-col bg-white/90 dark:bg-gray-800/90 border-gray-200 dark:border-gray-700"
              style={{ fontFamily: 'Poppins, -apple-system, BlinkMacSystemFont, sans-serif' }}
            >
              {/* Chat Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Accrued Support
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Online now
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowChatbot(false)}
                  className="p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Hi! I'm here to help with any questions about Accrued.</p>
            </div>
          )}

                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-2xl ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                      }`}
                    >
                      {message.content}
                        </div>
                      </div>
                    ))}

                    {isLoading && (
                  <div className="flex justify-start">
                    <div className="px-4 py-2 rounded-2xl bg-gray-100 dark:bg-gray-700">
                          <div className="flex space-x-1">
                        <div className="w-2 h-2 rounded-full animate-bounce bg-gray-500 dark:bg-gray-400" />
                        <div className="w-2 h-2 rounded-full animate-bounce delay-100 bg-gray-500 dark:bg-gray-400" />
                        <div className="w-2 h-2 rounded-full animate-bounce delay-200 bg-gray-500 dark:bg-gray-400" />
                          </div>
                        </div>
                      </div>
                    )}
                </div>

                {/* Chat Input */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 rounded-xl border transition-colors focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    />
                    <button 
                      onClick={sendMessage}
                    disabled={!inputMessage.trim() || isLoading}
                    className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-5 h-5" />
                    </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 