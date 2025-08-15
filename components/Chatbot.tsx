import React, { useState, useRef, useEffect } from 'react';
import { DocumentGroup } from '../types';
import type { ChatMessage, ProjectTask, User } from '../types';
import { normalizeString, parseNaturalDate } from '../utils';

const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
);
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

const questions = [
  "Ai sẽ thực hiện công việc này? (Nhập tên, có thể nhập nhiều người, cách nhau bởi dấu phẩy)",
  "Tên công việc là gì?",
  `Sản phẩm cần nộp thuộc loại nào? (Gõ: ${Object.values(DocumentGroup).join(', ')})`,
  "Ngày bắt đầu là khi nào? (VD: hôm nay, 25/12/2024)",
  "Hạn chót là khi nào? (VD: ngày mai, 31/12/2024)",
  "Bạn có muốn thêm mô tả chi tiết không? (Nếu không, gõ 'không' hoặc bỏ trống)"
];

interface ChatbotProps {
  user: User;
  allUsers: User[];
  onClose: () => void;
  onAddTask: (task: Partial<Omit<ProjectTask, 'id' | 'dependencies' | 'userId'>>) => void;
}

const Chatbot: React.FC<ChatbotProps> = ({ user, allUsers, onClose, onAddTask }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [taskData, setTaskData] = useState<Partial<ProjectTask>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Start the conversation
    setMessages([{ id: Date.now(), sender: 'ai', text: `Chào ${user.fullName}! Hãy cùng tạo một công việc mới. ${questions[0]}`}]);
  }, [user.fullName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(scrollToBottom, [messages]);

  const addMessage = (sender: 'user' | 'ai', text: string) => {
    setMessages(prev => [...prev, { id: Date.now() + prev.length, sender, text }]);
  };

  const handleSend = () => {
    if (input.trim() === '' || isCompleted) return;
    const userAnswer = input.trim();
    addMessage('user', userAnswer);
    setInput('');

    let isValid = true;
    let errorMessage = '';
    const updatedTaskData = { ...taskData };

    switch (currentStep) {
        case 0: // Owner
            const names = userAnswer.split(',').map(name => name.trim()).filter(Boolean);
            const foundOwners: string[] = [];
            const notFoundNames: string[] = [];
            const ambiguousNames: { name: string, matches: string[] }[] = [];

            names.forEach(name => {
                const normalizedName = normalizeString(name);
                if (!normalizedName) return;

                const matches = allUsers.filter(u => normalizeString(u.fullName).includes(normalizedName) || normalizeString(u.username).includes(normalizedName));

                if (matches.length === 1) {
                    if (!foundOwners.includes(matches[0].fullName)) {
                        foundOwners.push(matches[0].fullName);
                    }
                } else if (matches.length > 1) {
                    ambiguousNames.push({ name: name, matches: matches.map(u => u.fullName) });
                } else {
                    notFoundNames.push(name);
                }
            });
            
            const errorParts = [];
            if (notFoundNames.length > 0) {
                errorParts.push(`Không tìm thấy người dùng: ${notFoundNames.join(', ')}.`);
            }
            if (ambiguousNames.length > 0) {
                ambiguousNames.forEach(amb => {
                    errorParts.push(`Tên "${amb.name}" không rõ ràng, có thể là: ${amb.matches.join(' hoặc ')}. Vui lòng dùng tên đầy đủ hoặc username.`);
                });
            }

            if (errorParts.length > 0) {
                isValid = false;
                errorMessage = errorParts.join(' ');
            } else if (foundOwners.length === 0) {
                isValid = false;
                errorMessage = "Vui lòng nhập ít nhất một người phụ trách hợp lệ.";
            } else {
                updatedTaskData.owner = foundOwners;
            }
            break;
        case 1: // Name
            updatedTaskData.name = userAnswer;
            break;
        case 2: // Document Group
            const normalizedAnswer = normalizeString(userAnswer);
            const foundGroup = Object.values(DocumentGroup).find(g => normalizeString(g).includes(normalizedAnswer));
            if (foundGroup) {
                updatedTaskData.documentGroup = foundGroup;
            } else {
                isValid = false;
                errorMessage = `Loại không hợp lệ. Vui lòng chọn một trong: ${Object.values(DocumentGroup).join(', ')}.`;
            }
            break;
        case 3: // Start Date
            const parsedStartDate = parseNaturalDate(userAnswer);
            if (parsedStartDate) {
                updatedTaskData.startDate = parsedStartDate;
            } else {
                isValid = false;
                errorMessage = "Định dạng ngày không hợp lệ. Vui lòng dùng 'hôm nay', 'ngày mai', hoặc YYYY-MM-DD, DD/MM/YYYY.";
            }
            break;
        case 4: // End Date
            const parsedEndDate = parseNaturalDate(userAnswer);
            if (parsedEndDate) {
                 if (updatedTaskData.startDate && new Date(parsedEndDate) < new Date(updatedTaskData.startDate)) {
                    isValid = false;
                    errorMessage = "Ngày kết thúc không được trước ngày bắt đầu.";
                 } else {
                    updatedTaskData.endDate = parsedEndDate;
                 }
            } else {
                isValid = false;
                errorMessage = "Định dạng ngày không hợp lệ. Vui lòng dùng 'hôm nay', 'ngày mai', hoặc YYYY-MM-DD, DD/MM/YYYY.";
            }
            break;
        case 5: // Description
            if (userAnswer.toLowerCase() !== 'không' && userAnswer !== '') {
                updatedTaskData.description = userAnswer;
            }
            break;
    }
    
    if (isValid) {
        setTaskData(updatedTaskData);
        const nextStep = currentStep + 1;
        if (nextStep < questions.length) {
            setCurrentStep(nextStep);
            addMessage('ai', questions[nextStep]);
        } else {
            onAddTask(updatedTaskData);
            const owners = updatedTaskData.owner || [];
            addMessage('ai', `Tuyệt vời! Đã tạo công việc "${updatedTaskData.name}" cho ${owners.join(', ')}.`);
            setIsCompleted(true);
        }
    } else {
        addMessage('ai', `${errorMessage} ${questions[currentStep]}`);
    }
  };

  return (
    <div className="fixed bottom-24 right-8 glass-pane w-96 h-[32rem] rounded-lg shadow-2xl flex flex-col z-50">
      <header className="flex items-center justify-between p-4 border-b border-[var(--glass-border)]">
        <h3 className="font-bold text-white text-lg">Trợ lý AI Tạo Việc</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-white"><CloseIcon /></button>
      </header>
      <div className="flex-1 p-4 overflow-y-auto bg-black/20 custom-scrollbar">
        {messages.map(msg => (
          <div key={msg.id} className={`flex mb-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`rounded-lg px-4 py-2 max-w-xs ${msg.sender === 'user' ? 'bg-gradient-to-br from-cyan-500 to-indigo-500 text-white' : 'bg-gray-700/80 text-gray-200'}`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-3 border-t border-[var(--glass-border)]">
        <div className="flex items-center bg-black/30 rounded-md border border-gray-600 focus-within:ring-2 focus-within:ring-[var(--accent-cyan)]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isCompleted ? "Đã hoàn thành!" : "Nhập câu trả lời..."}
            className="flex-1 bg-transparent px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
            disabled={isCompleted}
          />
          <button onClick={handleSend} disabled={isCompleted || input.trim() === ''} className="p-2 text-[var(--accent-cyan)] disabled:text-gray-500 hover:text-sky-300">
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;