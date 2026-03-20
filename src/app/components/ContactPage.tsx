import { Mail, Phone, MapPin, Send, Clock, MessageSquare, CheckCircle, Globe } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import Navigation from './Navigation';
import Footer from './Footer';

interface ContactPageProps {
  onNavigate: (page: string) => void;
}

export default function ContactPage({ onNavigate }: ContactPageProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    subject: '',
    message: '',
    inquiryType: 'general'
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In production, this would send to your backend
    console.log('Form submitted:', formData);
    setIsSubmitted(true);
    
    // Reset form after 3 seconds
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({
        name: '',
        email: '',
        company: '',
        phone: '',
        subject: '',
        message: '',
        inquiryType: 'general'
      });
    }, 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
      {/* Subtle Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        <Navigation onNavigate={onNavigate} activePage="contact" />

        {/* Hero Section */}
        <section className="relative pt-32 pb-12 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(12,212,170,0.05)] to-transparent"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <Badge className="mb-6 bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border-[rgba(12,212,170,0.3)] hover:bg-[rgba(12,212,170,0.15)]">
                <MessageSquare className="w-3 h-3 mr-2" />
                Get In Touch
              </Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6">
                Contact <span className="bg-gradient-to-r from-[#0cd4aa] to-[#06a885] bg-clip-text text-transparent">Our Team</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-500 dark:text-[#94a3b8] mb-8">
                Have questions about SMT Monitor? We're here to help. Reach out to our team and we'll get back to you within 24 hours.
              </p>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="relative py-12 pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Contact Information */}
              <div className="lg:col-span-1 space-y-6">
                {/* Contact Cards */}
                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-6 hover:border-[rgba(12,212,170,0.4)] transition-all">
                  <div className="w-12 h-12 rounded-lg bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mb-4 text-[#0cd4aa]">
                    <Mail className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Email Us</h3>
                  <p className="text-slate-500 dark:text-[#94a3b8] mb-3 text-sm">Our team is available to answer your questions</p>
                  <a href="mailto:hello@smtmonitor.com" className="text-[#0cd4aa] hover:text-[#0be4ba] transition-colors cursor-pointer">
                    hello@smtmonitor.com
                  </a>
                </div>

                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-6 hover:border-[rgba(12,212,170,0.4)] transition-all">
                  <div className="w-12 h-12 rounded-lg bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mb-4 text-[#0cd4aa]">
                    <Phone className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Call Us</h3>
                  <p className="text-slate-500 dark:text-[#94a3b8] mb-3 text-sm">Mon-Fri from 9am to 6pm EST</p>
                  <a href="tel:+1-555-SMT-MNTR" className="text-[#0cd4aa] hover:text-[#0be4ba] transition-colors cursor-pointer">
                    +1 (555) 768-6687
                  </a>
                </div>

                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-6 hover:border-[rgba(12,212,170,0.4)] transition-all">
                  <div className="w-12 h-12 rounded-lg bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mb-4 text-[#0cd4aa]">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Visit Us</h3>
                  <p className="text-slate-500 dark:text-[#94a3b8] mb-3 text-sm">Come say hello at our office</p>
                  <address className="text-[#0cd4aa] not-italic">
                    123 Tech Boulevard<br />
                    San Francisco, CA 94102<br />
                    United States
                  </address>
                </div>

                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-6 hover:border-[rgba(12,212,170,0.4)] transition-all">
                  <div className="w-12 h-12 rounded-lg bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mb-4 text-[#0cd4aa]">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Business Hours</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-slate-500 dark:text-[#94a3b8]">
                      <span>Monday - Friday</span>
                      <span className="text-[#0cd4aa]">9:00 - 18:00</span>
                    </div>
                    <div className="flex justify-between text-slate-500 dark:text-[#94a3b8]">
                      <span>Saturday</span>
                      <span className="text-[#0cd4aa]">10:00 - 16:00</span>
                    </div>
                    <div className="flex justify-between text-slate-500 dark:text-[#94a3b8]">
                      <span>Sunday</span>
                      <span className="text-slate-400 dark:text-[#64748b]">Closed</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="lg:col-span-2">
                <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-6 md:p-8">
                  {isSubmitted ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 rounded-full bg-[rgba(12,212,170,0.2)] border border-[rgba(12,212,170,0.3)] flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-[#0cd4aa]" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Message Sent Successfully!</h3>
                      <p className="text-slate-500 dark:text-[#94a3b8]">
                        Thank you for contacting us. We'll get back to you within 24 hours.
                      </p>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-6">Send us a Message</h2>
                      
                      <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Inquiry Type */}
                        <div>
                          <Label htmlFor="inquiryType" className="text-slate-700 dark:text-[#e2e8f0] mb-2 block">
                            What can we help you with? *
                          </Label>
                          <select
                            id="inquiryType"
                            name="inquiryType"
                            value={formData.inquiryType}
                            onChange={handleChange}
                            required
                            className="w-full backdrop-blur-md bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)] cursor-pointer"
                          >
                            <option value="general">General Inquiry</option>
                            <option value="sales">Sales & Pricing</option>
                            <option value="support">Technical Support</option>
                            <option value="partnership">Partnership Opportunities</option>
                            <option value="demo">Request a Demo</option>
                            <option value="feedback">Feedback & Suggestions</option>
                          </select>
                        </div>

                        {/* Name and Email */}
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="name" className="text-slate-700 dark:text-[#e2e8f0] mb-2 block">
                              Full Name *
                            </Label>
                            <Input
                              id="name"
                              name="name"
                              type="text"
                              value={formData.name}
                              onChange={handleChange}
                              required
                              placeholder="John Doe"
                              className="bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border-[rgba(12,212,170,0.3)] text-slate-900 dark:text-white placeholder:text-[#6b7280] focus:border-[#0cd4aa]"
                            />
                          </div>
                          <div>
                            <Label htmlFor="email" className="text-slate-700 dark:text-[#e2e8f0] mb-2 block">
                              Email Address *
                            </Label>
                            <Input
                              id="email"
                              name="email"
                              type="email"
                              value={formData.email}
                              onChange={handleChange}
                              required
                              placeholder="john@company.com"
                              className="bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border-[rgba(12,212,170,0.3)] text-slate-900 dark:text-white placeholder:text-[#6b7280] focus:border-[#0cd4aa]"
                            />
                          </div>
                        </div>

                        {/* Company and Phone */}
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="company" className="text-slate-700 dark:text-[#e2e8f0] mb-2 block">
                              Company Name
                            </Label>
                            <Input
                              id="company"
                              name="company"
                              type="text"
                              value={formData.company}
                              onChange={handleChange}
                              placeholder="Your Company"
                              className="bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border-[rgba(12,212,170,0.3)] text-slate-900 dark:text-white placeholder:text-[#6b7280] focus:border-[#0cd4aa]"
                            />
                          </div>
                          <div>
                            <Label htmlFor="phone" className="text-slate-700 dark:text-[#e2e8f0] mb-2 block">
                              Phone Number
                            </Label>
                            <Input
                              id="phone"
                              name="phone"
                              type="tel"
                              value={formData.phone}
                              onChange={handleChange}
                              placeholder="+1 (555) 000-0000"
                              className="bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border-[rgba(12,212,170,0.3)] text-slate-900 dark:text-white placeholder:text-[#6b7280] focus:border-[#0cd4aa]"
                            />
                          </div>
                        </div>

                        {/* Subject */}
                        <div>
                          <Label htmlFor="subject" className="text-slate-700 dark:text-[#e2e8f0] mb-2 block">
                            Subject *
                          </Label>
                          <Input
                            id="subject"
                            name="subject"
                            type="text"
                            value={formData.subject}
                            onChange={handleChange}
                            required
                            placeholder="How can we help you?"
                            className="bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border-[rgba(12,212,170,0.3)] text-slate-900 dark:text-white placeholder:text-[#6b7280] focus:border-[#0cd4aa]"
                          />
                        </div>

                        {/* Message */}
                        <div>
                          <Label htmlFor="message" className="text-slate-700 dark:text-[#e2e8f0] mb-2 block">
                            Message *
                          </Label>
                          <textarea
                            id="message"
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            required
                            rows={6}
                            placeholder="Tell us more about your inquiry..."
                            className="w-full backdrop-blur-md bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-slate-900 dark:text-white placeholder:text-[#6b7280] focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)] resize-none"
                          />
                        </div>

                        {/* Submit Button */}
                        <Button
                          type="submit"
                          className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md font-medium py-6 text-base"
                        >
                          <Send className="w-5 h-5 mr-2" />
                          Send Message
                        </Button>

                        <p className="text-sm text-slate-500 dark:text-[#94a3b8] text-center">
                          By submitting this form, you agree to our Privacy Policy and Terms of Service.
                        </p>
                      </form>
                    </>
                  )}
                </div>

                {/* Quick Links */}
                <div className="mt-8 grid sm:grid-cols-3 gap-4">
                  <div 
                    className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-xl p-4 hover:border-[rgba(12,212,170,0.4)] transition-all cursor-pointer"
                    onClick={() => onNavigate('pricing')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[rgba(12,212,170,0.2)] flex items-center justify-center text-[#0cd4aa]">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-medium text-sm">View Pricing</h4>
                        <p className="text-slate-500 dark:text-[#94a3b8] text-xs">Explore our plans</p>
                      </div>
                    </div>
                  </div>

                  <div 
                    className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-xl p-4 hover:border-[rgba(12,212,170,0.4)] transition-all cursor-pointer"
                    onClick={() => onNavigate('blog')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[rgba(12,212,170,0.2)] flex items-center justify-center text-[#0cd4aa]">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-medium text-sm">Read Blog</h4>
                        <p className="text-slate-500 dark:text-[#94a3b8] text-xs">Latest insights</p>
                      </div>
                    </div>
                  </div>

                  <div 
                    className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.2)] rounded-xl p-4 hover:border-[rgba(12,212,170,0.4)] transition-all cursor-pointer"
                    onClick={() => onNavigate('single-user')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[rgba(12,212,170,0.2)] flex items-center justify-center text-[#0cd4aa]">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-medium text-sm">Try Demo</h4>
                        <p className="text-slate-500 dark:text-[#94a3b8] text-xs">See it in action</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer onNavigate={onNavigate} />
      </div>
    </div>
  );
}
