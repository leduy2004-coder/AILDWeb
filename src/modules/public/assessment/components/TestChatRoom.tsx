import React, { useState, useRef, useEffect } from 'react';
import { Box, Typography, TextField, IconButton, Paper, CircularProgress, Avatar } from '@mui/material';
import { IconSend, IconRobot, IconUser } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { useChatWithAI } from '@/apis/assessment/hook';
import { getChatHistory } from '@/apis/assessment/assessment.api';
import { toast } from 'react-toastify';
import logoTutor from '@/assests/images/logo.png';

interface TestChatRoomProps {
  assessmentId: number;
  chatMaxTurns: number;
  onFinish: (finalScore?: number, interviewScore?: number, status?: string) => void;
}

interface Message {
  id: string;
  role: 'AI' | 'USER';
  content: string;
}

export const TestChatRoom: React.FC<TestChatRoomProps> = ({ assessmentId, chatMaxTurns, onFinish }) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const chatMutation = useChatWithAI({ assessmentId });
  const initTriggered = useRef(false);

  useEffect(() => {
    if (initTriggered.current) return;
    initTriggered.current = true;

    const startInterview = () => {
      chatMutation.mutate(
        { message: `Bắt đầu phỏng vấn. Hãy chào tôi, phổ biến ngắn gọn luật phỏng vấn (tối đa ${chatMaxTurns} lượt hỏi đáp) và đặt ngay câu hỏi đầu tiên.` },
        {
          onSuccess: (res) => {
            setMessages([{ id: Date.now().toString(), role: 'AI', content: res.result.reply }]);
          },
          onError: () => {
            setMessages([{ id: 'error', role: 'AI', content: "Có lỗi xảy ra khi kết nối. Vui lòng thử lại." }]);
          }
        }
      );
    };

    // Resume after a reload: show the saved conversation instead of greeting again
    getChatHistory(assessmentId)
      .then((res) => {
        const history = res.result || [];
        if (history.length > 0) {
          setMessages(history.map((m) => ({ id: m.id.toString(), role: m.role, content: m.content })));
        } else {
          startInterview();
        }
      })
      .catch(startInterview);
  }, [assessmentId]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim() || chatMutation.isPending) return;

    const userMsg = inputValue.trim();
    setInputValue('');
    
    // Focus back immediately
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
    
    // Optimistic UI update
    const newUserMsg: Message = { id: Date.now().toString(), role: 'USER', content: userMsg };
    setMessages(prev => [...prev, newUserMsg]);

    chatMutation.mutate(
      { message: userMsg },
      {
        onSuccess: (res) => {
          if (res.result) {
            // Last answer: skip the AI closing message and go straight to the result screen
            if (res.result.isFinished) {
              onFinish(res.result.finalScore, res.result.interviewScore, res.result.status);
              return;
            }

            const aiMsg: Message = {
              id: (Date.now() + 1).toString(),
              role: 'AI',
              content: res.result.reply,
            };
            setMessages(prev => [...prev, aiMsg]);
          }
        },
        onError: () => {
          toast.error(t('assessment.chatError', 'Lỗi kết nối. Vui lòng thử lại.'));
          setMessages(prev => prev.filter(m => m.id !== newUserMsg.id));
          setInputValue(userMsg);
        }
      }
    );
  };

  const answeredCount = messages.filter(m => m.role === 'USER').length;
  const isGrading = chatMutation.isPending && answeredCount >= chatMaxTurns;

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.5, md: 2 },
        borderRadius: '16px',
        border: '1px solid #E2E8F0',
        backgroundColor: '#FFFFFF',
        maxWidth: '800px',
        margin: '0 auto',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        height: { xs: '85vh', md: '680px' }, // Responsive height
      }}
    >
      <Box display="flex" alignItems="center" gap={2} mb={3} pb={2} borderBottom="1px solid #F1F5F9">
        <Avatar src={logoTutor.src} sx={{ bgcolor: 'white', width: { xs: 40, md: 42 }, height: { xs: 40, md: 42 }, border: '1px solid #E2E8F0' }} imgProps={{ sx: { objectFit: 'cover', transform: 'scale(1.35)' } }} />
        <Box>
          <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ fontSize: { xs: '0.9rem', md: '1rem' } }}>
            {t('assessment.aiInterviewer', 'Giám khảo AI')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', md: '0.8rem' } }}>
            {t('assessment.aiInterviewerDesc', 'Trả lời các câu hỏi để hoàn tất bài thi')} • Lượt trả lời: {messages.filter(m => m.role === 'USER').length} / {chatMaxTurns}
          </Typography>
        </Box>
      </Box>

      {/* Messages Area */}
      <Box 
        flex={1} 
        overflow="auto" 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: 2, 
          pr: 1.5, 
          mb: 2,
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#CBD5E1',
            borderRadius: '10px',
            '&:hover': {
              backgroundColor: '#94A3B8',
            },
          },
        }}
      >
        {messages.map((msg) => (
          <Box
            key={msg.id}
            display="flex"
            justifyContent={msg.role === 'USER' ? 'flex-end' : 'flex-start'}
            alignItems="flex-start"
            gap={1.5}
          >
            {msg.role === 'AI' && (
              <Avatar src={logoTutor.src} sx={{ bgcolor: 'white', width: { xs: 32, md: 36 }, height: { xs: 32, md: 36 }, border: '1px solid #E2E8F0' }} imgProps={{ sx: { objectFit: 'cover', transform: 'scale(1.35)' } }} />
            )}
            
            <Box
              sx={{
                maxWidth: { xs: '85%', md: '75%' },
                p: { xs: 1.5, md: 2 },
                borderRadius: '16px',
                borderTopLeftRadius: msg.role === 'AI' ? 0 : '16px',
                borderTopRightRadius: msg.role === 'USER' ? 0 : '16px',
                backgroundColor: msg.role === 'USER' ? '#1E3A8A' : '#EFF6FF',
                color: msg.role === 'USER' ? '#FFFFFF' : '#1E293B',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
              }}
            >
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: { xs: '0.85rem', md: '0.9rem' } }}>
                {msg.content}
              </Typography>
            </Box>

            {msg.role === 'USER' && (
              <Avatar sx={{ bgcolor: '#F1F5F9', color: '#64748B', width: { xs: 28, md: 30 }, height: { xs: 28, md: 30 } }}>
                <IconUser size={18} />
              </Avatar>
            )}
          </Box>
        ))}
        
        {chatMutation.isPending && (
          <Box display="flex" justifyContent="flex-start" alignItems="flex-start" gap={1.5}>
            <Avatar src={logoTutor.src} sx={{ bgcolor: 'white', width: { xs: 32, md: 36 }, height: { xs: 32, md: 36 }, border: '1px solid #E2E8F0' }} imgProps={{ sx: { objectFit: 'cover', transform: 'scale(1.35)' } }} />
            <Box sx={{ p: 2, borderRadius: '16px', borderTopLeftRadius: 0, backgroundColor: '#EFF6FF', display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <CircularProgress size={20} />
              {isGrading && (
                <Typography variant="body2" color="text.secondary">
                  {t('assessment.gradingInterview', 'Đang chấm điểm và tạo gợi ý cho bạn...')}
                </Typography>
              )}
            </Box>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input Area */}
      <Box display="flex" gap={2} alignItems="flex-end">
        <TextField
          fullWidth
          size="small"
          multiline
          maxRows={4}
          placeholder={t('assessment.chatPlaceholder', 'Nhập tin nhắn...')}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyPress}
          inputRef={inputRef}
          slotProps={{
            input: {
              readOnly: chatMutation.isPending,
            }
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              backgroundColor: '#F8FAFC',
            }
          }}
        />
        <IconButton
          color="primary"
          onClick={handleSend}
          disabled={!inputValue.trim() || chatMutation.isPending}
          sx={{
            backgroundColor: '#1E3A8A',
            color: 'white',
            width: { xs: 36, md: 40 },
            height: { xs: 36, md: 40 },
            borderRadius: '12px',
            '&:hover': {
              backgroundColor: '#172554',
            },
            '&.Mui-disabled': {
              backgroundColor: '#E2E8F0',
              color: '#94A3B8'
            }
          }}
        >
          <IconSend size={20} />
        </IconButton>
      </Box>
    </Paper>
  );
};
