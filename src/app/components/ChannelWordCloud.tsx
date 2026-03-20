import { Twitter, Facebook, Linkedin, Instagram, Youtube, MessageSquare, Newspaper, Globe, Radio, Mic, FileText, MessagesSquare, Hash } from 'lucide-react';

export default function ChannelWordCloud() {
  const channels = [
    { name: 'Twitter', size: 'text-4xl', icon: Twitter, x: '10%', y: '15%', delay: '0s', color: '#1DA1F2' },
    { name: 'Facebook', size: 'text-5xl', icon: Facebook, x: '25%', y: '35%', delay: '0.1s', color: '#4267B2' },
    { name: 'LinkedIn', size: 'text-3xl', icon: Linkedin, x: '45%', y: '20%', delay: '0.2s', color: '#0077B5' },
    { name: 'Instagram', size: 'text-4xl', icon: Instagram, x: '65%', y: '40%', delay: '0.3s', color: '#E4405F' },
    { name: 'YouTube', size: 'text-3xl', icon: Youtube, x: '80%', y: '25%', delay: '0.4s', color: '#FF0000' },
    { name: 'News', size: 'text-5xl', icon: Newspaper, x: '15%', y: '60%', delay: '0.5s', color: '#FFA500' },
    { name: 'Blogs', size: 'text-4xl', icon: FileText, x: '35%', y: '70%', delay: '0.6s', color: '#10B981' },
    { name: 'Forums', size: 'text-3xl', icon: MessagesSquare, x: '55%', y: '65%', delay: '0.7s', color: '#8B5CF6' },
    { name: 'Podcasts', size: 'text-4xl', icon: Mic, x: '75%', y: '75%', delay: '0.8s', color: '#EC4899' },
    { name: 'Reddit', size: 'text-3xl', icon: MessageSquare, x: '20%', y: '85%', delay: '0.9s', color: '#FF4500' },
    { name: 'Web', size: 'text-4xl', icon: Globe, x: '50%', y: '50%', delay: '1s', color: '#0cd4aa' },
    { name: 'Radio', size: 'text-3xl', icon: Radio, x: '70%', y: '10%', delay: '1.1s', color: '#F59E0B' },
    { name: 'TikTok', size: 'text-4xl', icon: Hash, x: '40%', y: '10%', delay: '1.2s', color: '#00F2EA' },
  ];

  return (
    <div className="relative w-full h-full min-h-[400px] backdrop-blur-sm bg-[rgba(10,22,40,0.4)] rounded-lg overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[rgba(12,212,170,0.05)] via-transparent to-[rgba(12,212,170,0.1)]" />
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, rgba(12,212,170,0.3) 1px, transparent 0)`,
        backgroundSize: '40px 40px'
      }} />

      {/* Channel words scattered across */}
      {channels.map((channel, index) => {
        const Icon = channel.icon;
        return (
          <div
            key={index}
            className="absolute flex flex-col items-center gap-2 animate-float"
            style={{
              left: channel.x,
              top: channel.y,
              animationDelay: channel.delay,
              animationDuration: '3s',
              animationIterationCount: 'infinite',
            }}
          >
            <Icon 
              className={`${channel.size} opacity-80 hover:opacity-100 transition-all hover:scale-110`}
              style={{
                color: channel.color,
                filter: `drop-shadow(0 0 8px ${channel.color}80)`,
              }}
            />
            <span 
              className={`font-bold text-white/90 ${channel.size === 'text-5xl' ? 'text-base' : 'text-sm'} whitespace-nowrap`}
              style={{
                textShadow: `0 0 10px ${channel.color}80`,
              }}
            >
              {channel.name}
            </span>
          </div>
        );
      })}

      {/* Floating particles effect */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-[#0cd4aa] rounded-full opacity-30 animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Center highlight text */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center">
          <div className="text-6xl md:text-7xl font-bold text-white/10 select-none">
            50+
          </div>
          <div className="text-xl md:text-2xl font-semibold text-white/20 select-none">
            CHANNELS
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}