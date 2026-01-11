import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import { api } from '../services/api';

const Support = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');

  const fetchMessages = async () => {
    const response = await api.get('/support/messages');
    setMessages(response.data);
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    await api.post('/support/messages', { message: input });
    setInput('');
    fetchMessages();
  };

  return (
    <div className="min-h-screen">
      <Breadcrumb title="客服" description="在线客服沟通" />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto glass-effect rounded-2xl p-6">
          <div className="space-y-4 max-h-[420px] overflow-y-auto mb-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-4 rounded-xl ${
                  msg.isFromUser ? 'bg-cyan-500/10 text-white ml-auto' : 'bg-white/5 text-gray-200'
                }`}
              >
                {msg.message}
              </div>
            ))}
            {messages.length === 0 && (
              <div className="text-center text-gray-400 py-12">暂无消息</div>
            )}
          </div>

          <form onSubmit={handleSend} className="flex gap-3">
            <input
              className="flex-1 px-4 py-3 bg-white/5 rounded-xl text-white"
              placeholder="输入消息..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="btn-primary px-6 flex items-center gap-2">
              <Send className="w-4 h-4" />
              发送
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Support;
