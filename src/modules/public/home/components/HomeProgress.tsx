'use client';

import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Chip,
  Alert,
  Paper,
  Tooltip,
  Button,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import dynamic from 'next/dynamic';
import {
  IconCheck,
  IconAlertTriangle,
  IconMinus,
  IconX,
  IconBrain,
  IconShieldCheck,
  IconCpu,
  IconHierarchy2,
  IconChartRadar,
  IconPlayerPlayFilled,
} from '@tabler/icons-react';
import { IDomainProgress, ISkillNode } from '@/types/student/student-dashboard.type';
import { useRouter } from 'next/navigation';
import {
  DEFAULT_DOMAINS as defaultDomains,
  DEFAULT_LEVELS as defaultLevels,
  DOMAIN_CHART_LABELS_MAP as domainChartLabelsMap,
  DOMAIN_THEME_MAP as domainThemeMap,
  getDomainLabelsMap,
  getLevelNameMap,
  getShortDomainTitleMap,
} from '../constant/home-progress.constant';

const Chart = dynamic(() => import('react-apexcharts').then((mod) => mod.default), { ssr: false });

type SkillNodeState = 'PASSED' | 'REVIEW' | 'NOT_PASSED' | 'NO_EVIDENCE';

const SKILL_NODE_STATES: SkillNodeState[] = ['PASSED', 'REVIEW', 'NOT_PASSED', 'NO_EVIDENCE'];

// Single source for the look of a state, used by both the nodes and the legend
const SKILL_NODE_STYLES: Record<
  SkillNodeState,
  {
    border: string;
    bg: string;
    title: string;
    iconBg: string;
    iconColor: string;
    chip: { backgroundColor: string; color: string; border: string };
    Icon: typeof IconCheck;
  }
> = {
  PASSED: {
    border: '#10B981',
    bg: '#ECFDF5',
    title: '#065F46',
    iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    iconColor: '#FFFFFF',
    chip: { backgroundColor: '#10B981', color: '#FFFFFF', border: '1px solid #10B981' },
    Icon: IconCheck,
  },
  REVIEW: {
    border: '#F59E0B',
    bg: '#FFFBEB',
    title: '#B45309',
    iconBg: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    iconColor: '#FFFFFF',
    chip: { backgroundColor: '#FEF3C7', color: '#B45309', border: '1px solid #FCD34D' },
    Icon: IconAlertTriangle,
  },
  NOT_PASSED: {
    border: '#F87171',
    bg: '#FEF2F2',
    title: '#B91C1C',
    iconBg: 'linear-gradient(135deg, #F87171 0%, #EF4444 100%)',
    iconColor: '#FFFFFF',
    chip: { backgroundColor: '#EF4444', color: '#FFFFFF', border: '1px solid #EF4444' },
    Icon: IconX,
  },
  NO_EVIDENCE: {
    border: '#E2E8F0',
    bg: '#FFFFFF',
    title: '#64748B',
    iconBg: '#F1F5F9',
    iconColor: '#94A3B8',
    chip: { backgroundColor: '#F1F5F9', color: '#475569', border: '1px dashed #94A3B8' },
    Icon: IconMinus,
  },
};

interface HomeProgressProps {
  domainProgresses?: IDomainProgress[];
  skillNodes?: ISkillNode[];
  isEvaluated?: boolean;
  lastEvaluationDate?: string | null;
}

export const HomeProgress: React.FC<HomeProgressProps> = ({
  domainProgresses = [],
  skillNodes = [],
  isEvaluated = false,
  lastEvaluationDate = null,
}) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  const domainLabelsMap = getDomainLabelsMap(t);
  const levelNameMap = getLevelNameMap(t);
  const shortDomainTitleMap = getShortDomainTitleMap(t);

  // Map progress items matching default 4 domains for the Radar Chart
  const progressItems = defaultDomains.map((code) => {
    const found = domainProgresses.find((d) => d.domainCode === code);
    const scoreVal = found ? (found.score ?? 0) : 0;
    return {
      code,
      label: domainLabelsMap[code] || code,
      chartLabel: domainChartLabelsMap[code] || code,
      value: isEvaluated ? scoreVal : 0,
      achievedLevel: isEvaluated && found ? found.achievedLevel ?? null : null,
    };
  });

  const chartSeries = [
    {
      name: t('admin_overview.table.score', 'Điểm năng lực'),
      data: progressItems.map((item) => item.value),
    },
  ];

  // Radar Chart Options with Ample Offsets
  const chartOptions: ApexCharts.ApexOptions = {
    chart: {
      type: 'radar',
      toolbar: { show: false },
      offsetY: 0,
      dropShadow: {
        enabled: true,
        blur: 6,
        left: 0,
        top: 2,
        opacity: 0.12,
      },
    },
    labels: progressItems.map((item) => item.chartLabel),
    stroke: {
      width: 3.5,
      colors: ['#1E3A8A'],
    },
    fill: {
      opacity: 0.3,
      colors: ['#2563EB'],
    },
    markers: {
      size: 7,
      colors: ['#1E3A8A'],
      strokeColors: '#ffffff',
      strokeWidth: 3,
      hover: { size: 9 },
    },
    yaxis: {
      show: false,
      min: 0,
      max: 100,
    },
    xaxis: {
      labels: {
        style: {
          colors: ['#1E293B', '#1E293B', '#1E293B', '#1E293B'],
          fontSize: '12px',
          fontWeight: 700,
        },
      },
    },
    grid: {
      padding: {
        top: 15,
        right: 35,
        bottom: 15,
        left: 35,
      },
    },
    plotOptions: {
      radar: {
        size: 125,
        polygons: {
          strokeColors: '#CBD5E1',
          connectorColors: '#CBD5E1',
          fill: {
            colors: ['#F8FAFC', '#FFFFFF'],
          },
        },
      },
    },
  };

  const completedCount = skillNodes.filter((n) => n.status === 'COMPLETED').length;

  const formattedLastEvalDate = lastEvaluationDate
    ? new Date(lastEvaluationDate).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '';

  return (
    <Box display="flex" flexDirection="column" gap={3} mb={5}>
      {/* TOP HEADER */}
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box
            sx={{
              p: 1.2,
              borderRadius: '12px',
              backgroundColor: '#1E3A8A',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconChartRadar size={26} />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight={700} color="text.primary" sx={{ '@media (max-width:600px)': { fontSize: '1.25rem' } }}>
              {t('home.currentProgress', 'Năng lực & Cây kỹ năng AI')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('home.skillTree.subtitle', 'Khung đánh giá 4 Miền năng lực × 3 Mức tiến trình (12 Node)')}
            </Typography>
          </Box>
        </Box>
      </Box>

      {isEvaluated ? (
        <Alert severity="success" sx={{ borderRadius: '12px', fontSize: '14px', fontWeight: 500 }}>
          {t('home.evaluatedAlert', {
            date: formattedLastEvalDate,
            defaultValue: `Đã làm bài đánh giá vào lúc ${formattedLastEvalDate}`,
          })}
        </Alert>
      ) : (
        <Alert severity="info" sx={{ borderRadius: '12px', fontSize: '14px', fontWeight: 500 }}>
          {t(
            'home.noEvaluationDesc',
            'Bạn chưa thực hiện bài đánh giá nào. Hãy bắt đầu bài đánh giá mới để đo lường năng lực AI của bạn!'
          )}
        </Alert>
      )}

      {/* MAIN SIDE-BY-SIDE GRID LAYOUT */}
      <Grid container spacing={3} alignItems="stretch">
        {/* LEFT COLUMN: RADAR CHART */}
        <Grid size={{ xs: 12, lg: 5.5 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'grey.200',
              backgroundColor: '#FFFFFF',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0px 4px 20px rgba(0,0,0,0.05)',
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="h5" fontWeight={700} color="text.primary" sx={{ fontSize: { xs: '1.1rem', md: '1.5rem' } }}>
                {t('home.radar.title', 'Biểu đồ Năng lực AI')}
              </Typography>
              <Chip
                label={isEvaluated ? t('home.radar.evaluated', 'Đã đánh giá') : t('home.radar.notEvaluated', 'Chưa đánh giá')}
                color={isEvaluated ? 'primary' : 'default'}
                size="small"
                sx={{ fontWeight: 700 }}
              />
            </Box>
            <Typography variant="caption" color="text.secondary" mb={1.5}>
              {t('home.radar.subtitle', 'Thang đo năng lực 0 - 100% (4 miền năng lực QĐ 3439/UNESCO)')}
            </Typography>

            {/* Center Radar Chart - Ample Padding to Prevent Text Clipping */}
            <Box
              sx={{
                flexGrow: 1,
                minHeight: 350,
                height: 370,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                px: 1,
                py: 1,
                overflow: 'visible',
                '& .apexcharts-canvas, & svg': {
                  overflow: 'visible !important',
                },
              }}
            >
              <Chart options={chartOptions} series={chartSeries} type="radar" height={370} width="100%" />
            </Box>

            {/* DOMAIN LEGEND LIST BELOW CHART - FULL TEXT WITHOUT CLIPPING */}
            <Box display="flex" flexDirection="column" gap={1.5} mt={2} pt={2} borderTop="1px dashed #E2E8F0">
              <Typography variant="caption" fontWeight={700} color="text.secondary">
                {t('home.radar.legendTitle', 'Chú thích 4 miền năng lực:')}
              </Typography>
              <Grid container spacing={1.5}>
                {progressItems.map((item) => {
                  const theme = domainThemeMap[item.code] || domainThemeMap.HCM;
                  return (
                    <Grid size={{ xs: 12, sm: 6 }} key={item.code}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.5,
                          borderRadius: '10px',
                          border: `1.5px solid ${theme.border}`,
                          backgroundColor: '#F8FAFC',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1.5,
                          height: '100%',
                        }}
                      >
                        <Box display="flex" alignItems="center" gap={1.2}>
                          <Box
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: '8px',
                              background: theme.bgGradient,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {theme.icon}
                          </Box>
                          <Box>
                            <Typography
                              variant="subtitle2"
                              fontWeight={700}
                              color={theme.textPrimary}
                              sx={{ lineHeight: 1.2, fontSize: '12px' }}
                            >
                              {item.code}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ fontSize: '11px', display: 'block', lineHeight: 1.3 }}
                            >
                              {item.label}
                            </Typography>
                          </Box>
                        </Box>
                        <Box display="flex" flexDirection="column" alignItems="flex-end" gap={0.5} flexShrink={0}>
                          <Chip
                            label={`${item.value}%`}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              fontSize: '12px',
                              height: '24px',
                              backgroundColor: '#1E3A8A',
                              color: '#FFF',
                            }}
                          />
                          {item.achievedLevel != null && (
                            <Tooltip title={t('competencyLevel.hint')} arrow>
                              <Typography
                                variant="caption"
                                fontWeight={700}
                                sx={{
                                  fontSize: '10px',
                                  lineHeight: 1.2,
                                  maxWidth: 84, // wraps the long label onto two lines
                                  textAlign: 'right',
                                  color: theme.textPrimary,
                                }}
                              >
                                {t(`competencyLevel.${item.achievedLevel}`)}
                              </Typography>
                            </Tooltip>
                          )}
                        </Box>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          </Paper>
        </Grid>

        {/* RIGHT COLUMN: VERTICAL SKILL TREE GRAPH (4 DOMAIN COLUMNS x 3 LEVEL NODES) */}
        <Grid size={{ xs: 12, lg: 6.5 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 1.5, sm: 3 },
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'grey.200',
              backgroundColor: '#FFFFFF',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0px 4px 20px rgba(0,0,0,0.05)',
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} mb={2} flexDirection={{ xs: 'column', sm: 'row' }} gap={1.5}>
              <Box>
                <Typography variant="h5" fontWeight={700} color="text.primary" sx={{ '@media (max-width:600px)': { fontSize: '15px' } }}>
                  {t('home.skillTree.title', 'Cây Kỹ Năng AI (12 Node)')}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t('home.skillTree.verticalSubtitle', 'Cấu trúc tiến trình theo chiều dọc (Level 1 ➔ Level 2 ➔ Level 3)')}
                </Typography>
              </Box>
              <Chip
                icon={<IconCheck size={16} style={{ color: '#FFFFFF' }} />}
                label={t('home.skillTree.completedShort', {
                  completed: completedCount,
                  defaultValue: `Đã đạt ${completedCount}/12`,
                })}
                sx={{
                  fontWeight: 700,
                  fontSize: '13px',
                  background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                  color: '#FFFFFF',
                  borderRadius: '8px',
                  boxShadow: '0 3px 10px rgba(16, 185, 129, 0.25)',
                  '& .MuiChip-icon': { color: '#FFFFFF' },
                }}
              />
            </Box>

            {/* 4 Vertical Skill Tree Columns */}
            <Grid container spacing={1.5} sx={{ flexGrow: 1 }} alignItems="stretch">
              {defaultDomains.map((domainCode) => {
                const theme = domainThemeMap[domainCode] || domainThemeMap.HCM;

                return (
                  <Grid size={{ xs: 6, sm: 3 }} key={domainCode}>
                    <Box
                      sx={{
                        p: { xs: 1, sm: 1.5 },
                        borderRadius: '14px',
                        backgroundColor: '#F8FAFC',
                        border: `1.5px solid ${theme.border}`,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                      }}
                    >
                      {/* Column Domain Header */}
                      <Box
                        sx={{
                          width: '100%',
                          py: { xs: 0.5, sm: 1 },
                          px: 0.5,
                          borderRadius: '10px',
                          background: theme.bgGradient,
                          color: '#FFF',
                          textAlign: 'center',
                          mb: 2,
                          boxShadow: '0px 3px 8px rgba(0,0,0,0.12)',
                        }}
                      >
                        <Box display="flex" justifyContent="center" mb={0.3}>
                          {theme.icon}
                        </Box>
                        <Typography
                          variant="caption"
                          fontWeight={700}
                          display="block"
                          sx={{ '@media (max-width:600px)': { fontSize: '9px' }, lineHeight: 1.2 }}
                        >
                          {shortDomainTitleMap[domainCode] || domainCode}
                        </Typography>
                      </Box>

                      {/* Vertical Level Nodes */}
                      <Box
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                        gap={1.2}
                        width="100%"
                        my="auto"
                      >
                        {defaultLevels.map((levelCode, lvlIdx) => {
                          // Match the level by its order (1-3): level codes differ between databases (L1 / UNDERSTAND)
                          const nodeData = skillNodes.find(
                            (n) =>
                              n.domainCode === domainCode &&
                              (Number(n.levelId) === lvlIdx + 1 || n.levelCode === levelCode)
                          );
                          const levelTitle = levelNameMap[levelCode] || levelCode;
                          const isCompleted = nodeData?.status === 'COMPLETED';
                          // Each node shows one state only. Never asked is "no evidence yet", not a failure;
                          // LOCKED/UNLOCKED is not shown because it does not limit what the student can be asked
                          const evidence: SkillNodeState =
                            nodeData?.evidenceStatus ||
                            (isCompleted ? 'PASSED' : nodeData?.recentAccuracy != null ? 'NOT_PASSED' : 'NO_EVIDENCE');
                          const state: SkillNodeState = nodeData?.needsReview ? 'REVIEW' : evidence;
                          const nodeStyle = SKILL_NODE_STYLES[state];
                          const StateIcon = nodeStyle.Icon;
                          const accuracyPercent =
                            nodeData?.recentAccuracy != null ? Math.round(Number(nodeData.recentAccuracy) * 100) : null;

                          return (
                            <React.Fragment key={levelCode}>
                              {/* Node Item Container */}
                              <Box
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  width: '100%',
                                }}
                              >
                                <Paper
                                  elevation={0}
                                  sx={{
                                    width: '100%',
                                    py: 1.2,
                                    px: 0.8,
                                    '@media (max-width:600px)': {
                                      py: 0.8,
                                      px: 0.4,
                                    },
                                    borderRadius: '12px',
                                    border: '2px solid',
                                    borderColor: nodeStyle.border,
                                    backgroundColor: nodeStyle.bg,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': {
                                      transform: 'scale(1.04)',
                                      boxShadow: `0px 4px 12px ${nodeStyle.border}40`,
                                    },
                                  }}
                                >
                                  <Box
                                    sx={{
                                      width: 36,
                                      height: 36,
                                      '@media (max-width:600px)': { width: 28, height: 28 },
                                      borderRadius: '50%',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      background: nodeStyle.iconBg,
                                    }}
                                  >
                                    <StateIcon size={18} color={nodeStyle.iconColor} />
                                  </Box>

                                  <Typography
                                    variant="caption"
                                    fontWeight={700}
                                    sx={{ color: nodeStyle.title, '@media (max-width:600px)': { fontSize: '9px' } }}
                                  >
                                    {levelTitle}
                                  </Typography>

                                  <Chip
                                    label={
                                      state === 'NOT_PASSED' && accuracyPercent != null
                                        ? `${t('home.skillTree.status.NOT_PASSED')} · ${accuracyPercent}%`
                                        : t(`home.skillTree.status.${state}`)
                                    }
                                    size="small"
                                    sx={{
                                      height: 'auto',
                                      minHeight: '18px',
                                      fontSize: '9px',
                                      fontWeight: 700,
                                      '& .MuiChip-label': { whiteSpace: 'normal', textAlign: 'center', py: '2px' },
                                      ...nodeStyle.chip,
                                    }}
                                  />
                                </Paper>
                              </Box>

                              {/* Vertical Line Connection */}
                              {lvlIdx < defaultLevels.length - 1 && (
                                <Box
                                  sx={{
                                    width: '3px',
                                    height: '18px',
                                    backgroundColor: isCompleted ? SKILL_NODE_STYLES.PASSED.border : '#CBD5E1',
                                    borderRadius: '2px',
                                    my: -0.2,
                                  }}
                                />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </Box>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>

            {/* COLOR STATUS LEGEND BAR AT BOTTOM OF SKILL TREE - SPACIOUS AND UNCLIPPED */}
            <Paper
              elevation={0}
              sx={{
                p: 1.5,
                mt: 2.5,
                borderRadius: '12px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: 1.5,
              }}
            >
              <Typography variant="caption" fontWeight={700} color="text.secondary">
                {t('home.skillTree.legend.title', 'Chú thích trạng thái:')}
              </Typography>

              {SKILL_NODE_STATES.map((state) => {
                const { chip, Icon } = SKILL_NODE_STYLES[state];
                return (
                  <Tooltip key={state} title={t(`home.skillTree.tooltip.${state}`)} arrow enterTouchDelay={0}>
                    <Chip
                      icon={<Icon size={13} color={chip.color} />}
                      label={t(`home.skillTree.status.${state}`)}
                      size="small"
                      tabIndex={0}
                      sx={{
                        ...chip,
                        fontWeight: 700,
                        fontSize: '11px',
                        height: '24px',
                        cursor: 'help',
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Paper>
            <Alert
              severity="info"
              sx={{
                mt: 2,
                borderRadius: '12px',
                py: 0.5,
                fontSize: '13px',
                backgroundColor: '#EFF6FF',
                color: '#1E3A8A',
                border: '1px solid #BFDBFE',
                '& .MuiAlert-icon': {
                  color: '#3B82F6',
                },
              }}
            >
              {t(
                'home.skillTree.cumulativeNote',
                '* Lưu ý: Cây kỹ năng thể hiện sự tiến bộ tích lũy qua nhiều bài đánh giá, giúp theo dõi sự phát triển toàn diện của bạn.'
              )}
            </Alert>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
