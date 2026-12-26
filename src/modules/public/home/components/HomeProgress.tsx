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
  IconLock,
  IconLockOpen,
  IconCheck,
  IconAlertTriangle,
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
                                  textAlign: 'right',
                                  color: item.achievedLevel === 0 ? '#B91C1C' : theme.textPrimary,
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
                          const status = nodeData?.status || (lvlIdx === 0 ? 'UNLOCKED' : 'LOCKED');
                          const needsReview = nodeData?.needsReview || false;
                          const levelTitle = levelNameMap[levelCode] || levelCode;

                          const isCompleted = status === 'COMPLETED';
                          const isUnlocked = status === 'UNLOCKED';
                          const isLocked = status === 'LOCKED';
                          // Result of the node, apart from whether its level is open: answered and below 50%
                          // is "not passed", never asked is "no evidence yet" (not the same as failing)
                          const evidence =
                            nodeData?.evidenceStatus ||
                            (isCompleted ? 'PASSED' : nodeData?.recentAccuracy != null ? 'NOT_PASSED' : 'NO_EVIDENCE');
                          const isNotPassed = evidence === 'NOT_PASSED';
                          const accuracyPercent = Math.round(Number(nodeData?.recentAccuracy ?? 0) * 100);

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
                                    borderColor: needsReview
                                      ? '#F59E0B'
                                      : isNotPassed
                                        ? '#F87171'
                                        : isCompleted
                                        ? '#10B981'
                                        : isUnlocked
                                          ? '#3B82F6'
                                          : '#E2E8F0',
                                    backgroundColor: needsReview
                                      ? '#FFFBEB'
                                      : isNotPassed
                                        ? '#FEF2F2'
                                        : isCompleted
                                        ? '#ECFDF5'
                                        : isUnlocked
                                          ? '#EFF6FF'
                                          : '#FFFFFF',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': {
                                      transform: 'scale(1.04)',
                                      boxShadow: needsReview
                                        ? '0px 4px 12px rgba(245,158,11,0.25)'
                                        : isCompleted
                                          ? '0px 4px 12px rgba(16,185,129,0.25)'
                                          : isUnlocked
                                            ? '0px 4px 12px rgba(59,130,246,0.25)'
                                            : 'none',
                                    },
                                  }}
                                >
                                  {/* Circular Badge Icon */}
                                  <Box
                                    sx={{
                                      width: 36,
                                      height: 36,
                                      '@media (max-width:600px)': { width: 28, height: 28 },
                                      borderRadius: '50%',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      background: needsReview
                                        ? 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
                                        : isCompleted
                                          ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                                          : isUnlocked
                                            ? 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)'
                                            : '#F1F5F9',
                                      boxShadow: needsReview
                                        ? '0px 3px 8px rgba(245,158,11,0.3)'
                                        : isCompleted
                                          ? '0px 3px 8px rgba(16,185,129,0.3)'
                                          : isUnlocked
                                            ? '0px 3px 8px rgba(59,130,246,0.3)'
                                            : 'none',
                                    }}
                                  >
                                    {needsReview ? (
                                      <IconAlertTriangle size={18} color="#FFFFFF" />
                                    ) : isCompleted ? (
                                      <IconCheck size={18} color="#FFFFFF" />
                                    ) : isUnlocked ? (
                                      <IconLockOpen size={16} color="#FFFFFF" />
                                    ) : (
                                      <IconLock size={16} color="#94A3B8" />
                                    )}
                                  </Box>

                                  <Typography
                                    variant="caption"
                                    fontWeight={700}
                                    sx={{
                                      color: needsReview
                                        ? '#B45309'
                                        : isCompleted
                                          ? '#065F46'
                                          : isUnlocked
                                            ? '#1E40AF'
                                            : '#64748B',
                                      '@media (max-width:600px)': { fontSize: '9px' },
                                    }}
                                  >
                                    {levelTitle}
                                  </Typography>

                                  {!needsReview && (
                                    <Tooltip
                                      arrow
                                      title={
                                        evidence === 'NOT_PASSED'
                                          ? t('home.skillTree.notPassedTooltip', {
                                              percent: accuracyPercent,
                                              defaultValue: `Tỷ lệ đúng gần nhất: ${accuracyPercent}% (cần từ 50%)`,
                                            })
                                          : evidence === 'NO_EVIDENCE'
                                            ? t(
                                                'home.skillTree.noEvidenceTooltip',
                                                'Chưa có câu hỏi nào của ô này trong các bài đã làm, chưa thể kết luận đạt hay chưa đạt.'
                                              )
                                            : ''
                                      }
                                    >
                                      <Chip
                                        label={
                                          evidence === 'PASSED'
                                            ? t('home.skillTree.status.PASSED', 'Đạt')
                                            : evidence === 'NOT_PASSED'
                                              ? `${t('home.skillTree.status.NOT_PASSED', 'Chưa đạt')} · ${accuracyPercent}%`
                                              : t('home.skillTree.status.NO_EVIDENCE', 'Chưa đủ minh chứng')
                                        }
                                        size="small"
                                        sx={{
                                          height: 'auto',
                                          minHeight: '18px',
                                          fontSize: '9px',
                                          fontWeight: 700,
                                          '& .MuiChip-label': { whiteSpace: 'normal', textAlign: 'center', py: '2px' },
                                          backgroundColor:
                                            evidence === 'PASSED' ? '#10B981' : evidence === 'NOT_PASSED' ? '#EF4444' : '#F1F5F9',
                                          color: evidence === 'NO_EVIDENCE' ? '#475569' : '#FFFFFF',
                                          border: evidence === 'NO_EVIDENCE' ? '1px dashed #94A3B8' : 'none',
                                        }}
                                      />
                                    </Tooltip>
                                  )}

                                  {needsReview && (
                                    <Tooltip title={t('home.skillTree.needsReview', 'Gợi ý ôn tập')}>
                                      <Chip
                                        icon={<IconAlertTriangle size={11} color="#D97706" />}
                                        label={t('home.skillTree.needsReview', 'Ôn tập')}
                                        size="small"
                                        sx={{
                                          height: '18px',
                                          fontSize: '9px',
                                          fontWeight: 700,
                                          backgroundColor: '#FEF3C7',
                                          color: '#B45309',
                                          border: '1px solid #FCD34D',
                                        }}
                                      />
                                    </Tooltip>
                                  )}
                                </Paper>
                              </Box>

                              {/* Vertical Line Connection */}
                              {lvlIdx < defaultLevels.length - 1 && (
                                <Box
                                  sx={{
                                    width: '3px',
                                    height: '18px',
                                    backgroundColor: isCompleted ? '#10B981' : '#CBD5E1',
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

              <Chip
                icon={<IconCheck size={13} color="#FFFFFF" />}
                label={t('home.skillTree.legend.passed', 'Đạt (đúng từ 50%)')}
                size="small"
                sx={{
                  backgroundColor: '#10B981',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '11px',
                  height: '24px',
                }}
              />

              <Chip
                label={t('home.skillTree.legend.notPassed', 'Chưa đạt (đã làm, dưới 50%)')}
                size="small"
                sx={{
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '11px',
                  height: '24px',
                }}
              />

              <Chip
                label={t('home.skillTree.legend.noEvidence', 'Chưa đủ minh chứng (chưa được hỏi)')}
                size="small"
                sx={{
                  backgroundColor: '#F1F5F9',
                  color: '#475569',
                  border: '1px dashed #94A3B8',
                  fontWeight: 700,
                  fontSize: '11px',
                  height: '24px',
                }}
              />

              <Chip
                icon={<IconLockOpen size={13} color="#FFFFFF" />}
                label={t('home.skillTree.legend.unlocked', 'Sẵn sàng')}
                size="small"
                sx={{
                  backgroundColor: '#3B82F6',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '11px',
                  height: '24px',
                }}
              />

              <Chip
                icon={<IconLock size={13} color="#475569" />}
                label={t('home.skillTree.legend.locked', 'Đã khóa')}
                size="small"
                sx={{
                  backgroundColor: '#CBD5E1',
                  color: '#334155',
                  fontWeight: 700,
                  fontSize: '11px',
                  height: '24px',
                }}
              />

              <Chip
                icon={<IconAlertTriangle size={13} color="#D97706" />}
                label={t('home.skillTree.legend.review', 'Gợi ý ôn tập')}
                size="small"
                sx={{
                  backgroundColor: '#FEF3C7',
                  color: '#B45309',
                  border: '1px solid #FCD34D',
                  fontWeight: 700,
                  fontSize: '11px',
                  height: '24px',
                }}
              />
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
