import { KnowledgeItem } from '../types';

export const knowledgeBase: KnowledgeItem[] = [
  {
    id: "kb-001",
    category: "returns",
    question: "What is your return policy?",
    answer: "We offer a 30-day hassle-free return policy. Items must be in their original packaging, unused, and with all tags intact to be eligible for a full refund or exchange.",
    keywords: ["return", "returns", "policy", "days", "packaging", "exchange", "refund"]
  },
  {
    id: "kb-002",
    category: "returns",
    question: "Do I have to pay for return shipping?",
    answer: "Return shipping is completely free if you choose to receive store credit or exchange the item for a different size/color. For standard refunds back to your original payment method, a flat $5.00 return processing fee is deducted from your refund amount.",
    keywords: ["return shipping", "free shipping", "shipping fee", "label", "processing fee", "cost"]
  },
  {
    id: "kb-003",
    category: "policy",
    question: "What is your refund policy?",
    answer: "Once we receive and inspect your returned item at our warehouse, we process refunds within 5 to 7 business days. You will receive an email confirmation, and the funds will be credited back to your original payment method. Depending on your financial institution, it may take an additional 3 to 5 business days for the credit to appear on your statement.",
    keywords: ["refund", "refunds", "process", "time", "days", "money back", "original payment", "credit card"]
  },
  {
    id: "kb-004",
    category: "shipping",
    question: "What are your shipping rates and delivery timelines?",
    answer: "We offer three shipping options:\n1. Standard Shipping: 3-5 business days. Free for orders over $50, otherwise flat rate of $4.99.\n2. Expedited Shipping: 1-2 business days. Flat rate of $14.99.\n3. Overnight Shipping: Next business day delivery if ordered before 2 PM EST. Flat rate of $24.99.\nPlease note that shipping timelines exclude weekends and federal holidays.",
    keywords: ["shipping", "rates", "delivery", "time", "timelines", "how long", "cost", "free shipping", "days"]
  },
  {
    id: "kb-005",
    category: "shipping",
    question: "Do you ship internationally?",
    answer: "Currently, we only ship inside the United States and Canada. Shipping to Canada takes 7-14 business days, with custom duties and import taxes calculated at checkout. We are actively working on expanding to international shipping in Europe and the UK by late 2026.",
    keywords: ["international", "worldwide", "ship", "canada", "europe", "uk", "outside US"]
  },
  {
    id: "kb-006",
    category: "policy",
    question: "How do I cancel my order?",
    answer: "You can cancel any order within 60 minutes of placing it directly from your 'Order History' page or by asking this bot. After 60 minutes, the order is forwarded to our fulfillment warehouse, and we can no longer cancel it. If that happens, you will need to receive the package and initiate a return.",
    keywords: ["cancel", "cancellation", "order cancel", "change order", "mistake", "stop order"]
  },
  {
    id: "kb-007",
    category: "payment",
    question: "What payment forms do you accept?",
    answer: "We accept all major credit and debit cards (Visa, MasterCard, American Express, Discover), PayPal, Apple Pay, Google Pay, and interest-free buy-now-pay-later installments via Klarna and Affirm.",
    keywords: ["payment", "methods", "pay", "credit card", "paypal", "apple pay", "google pay", "klarna", "affirm"]
  },
  {
    id: "kb-008",
    category: "payment",
    question: "What should I do if my payment fails?",
    answer: "If your payment is declined, please: 1. Confirm your credit card details (card number, expiration date, CVV, and billing zip code) exactly match your bank's records. 2. Verify you have sufficient funds or are not exceeding daily limits. 3. Try another card or payment method like PayPal. 4. Contact your bank to ensure the transaction is not blocked by fraud filters. If the issue persists, our support team can help you check if there are system interruptions.",
    keywords: ["payment fail", "declined", "card fail", "transaction failed", "payment error", "blocked"]
  },
  {
    id: "kb-009",
    category: "account",
    question: "How do I reset my account password?",
    answer: "To reset your password, visit the login page and click 'Forgot Password'. Enter your registered email address, and we will send you a secure password reset link. The link is valid for 60 minutes. If you do not see the email, please check your spam/junk folder.",
    keywords: ["reset password", "password", "forgot password", "locked out", "login issue", "change password"]
  },
  {
    id: "kb-010",
    category: "general",
    question: "What should I do if my product is defective, damaged, or incorrect?",
    answer: "We are deeply sorry if your order arrived damaged or incorrect! Please contact us immediately or email support@supportiq.ai with your order number and clear photos of the packaging and items. We will ship a free, brand-new replacement immediately, provide you with a pre-paid return shipment label for the damaged item, or issue a full refund. You will not have to pay anything extra.",
    keywords: ["damaged", "broken", "defective", "incorrect shipping", "wrong item", "missing", "faulty", "apology"]
  },
  {
    id: "kb-011",
    category: "account",
    question: "My account is locked. What do I do?",
    answer: "For your security, accounts are temporarily locked for 15 minutes after 5 consecutive failed login attempts. Your account will automatically unlock after 15 minutes, and you can try again or use the password reset link. If you need immediate access, you can contact an escalated support agent via this chat to verify your identity and unlock your profile.",
    keywords: ["locked", "account lock", "cannot login", "disabled", "security lock", "failed attempts"]
  }
];
