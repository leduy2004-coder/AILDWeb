import React, { useEffect } from 'react';
import {
  Alert,
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  Stack,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  ToggleButton,
  ToggleButtonGroup,
  Radio,
  FormHelperText,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuestion, useCreateQuestion, useUpdateQuestion, usePredictDifficulty, useCheckDuplicate } from '@/apis/question/hook';
import { toast } from 'react-toastify';
import { getQuestionErrorKey } from '@/modules/admin/question/constant/question.constant';
import { emptyOptions, getQuestionSchema, QuestionFormValues } from '../../schema/question.schema';
import AIGenerateDialog from '../modal/AIGenerateDialog';
import ConfirmCloseDialog from '../modal/ConfirmCloseDialog';
import DuplicateWarningDialog from '../modal/DuplicateWarningDialog';
import ExpandFieldModal from '../modal/ExpandFieldModal';
import SourcePassagesPanel from '../ai/SourcePassagesPanel';
import { ISourcePassage } from '@/types/admin/source-document.type';
import { IQuestionRequest, ISimilarQuestion } from '@/types/admin/question.type';

interface Props {
  open: boolean;
  onClose: () => void;
  questionId: number | null;
  onAIGenerate?: (data: any) => void;
  aiGeneratedData?: any;
  onClearAIData?: () => void;
}

export default function QuestionFormModal({ open, onClose, questionId, onAIGenerate, aiGeneratedData, onClearAIData }: Props) {
  const { t } = useTranslation('translation', { keyPrefix: 'admin_question' });
  const { t: tDomain } = useTranslation('translation', { keyPrefix: 'admin_overview.domain.name' });
  const { t: tLevel } = useTranslation('translation', { keyPrefix: 'admin_overview.level.name' });
  
  const isEdit = !!questionId;

  const [aiDialogOpen, setAiDialogOpen] = React.useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = React.useState(false);
  const [hasUnsavedAIData, setHasUnsavedAIData] = React.useState(false);
  const [expandModalField, setExpandModalField] = React.useState<'content' | null>(null);
  // Passages the AI draft cites; kept outside the form values and sent back as sourceChunkIds on save
  const [sourcePassages, setSourcePassages] = React.useState<ISourcePassage[]>([]);

  const schema = getQuestionSchema(t);

  const { control, handleSubmit, reset, watch, setValue, getValues, formState: { errors, isDirty } } = useForm<QuestionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      content: '',
      domainId: 1,
      levelId: 1,
      type: 'MULTIPLE_CHOICE',
      status: 'DRAFT',
      options: emptyOptions(),
      correctOptionIndex: 0,
    }
  });

  const { fields } = useFieldArray({
    control,
    name: 'options'
  });

  const watchCorrectIndex = watch('correctOptionIndex');

  const { data: detailData, isLoading: isLoadingDetail } = useQuestion(questionId as number);
  const createMutation = useCreateQuestion();
  const updateMutation = useUpdateQuestion();
  const predictMutation = usePredictDifficulty();
  const checkDuplicateMutation = useCheckDuplicate();
  // Answered in an assessment: everything but the status is read-only
  const isLocked = isEdit && !!detailData?.result?.hasAnswers;
  // A question that left draft never goes back to it
  const canBeDraft = !isEdit || !detailData?.result || detailData.result.status === 'DRAFT';
  // New question held back because similar ones exist, until the admin decides
  const [duplicateWarning, setDuplicateWarning] = React.useState<{ payload: IQuestionRequest; similar: ISimilarQuestion[] } | null>(null);

  useEffect(() => {
    if (open) {
      if (isEdit && detailData?.result) {
        const q = detailData.result;
        let correctIdx = null;
        const mappedOptions = q.options?.map((opt, idx) => {
          if (opt.isCorrect) correctIdx = idx;
          return {
            id: opt.id !== undefined && opt.id !== null ? Number(opt.id) : undefined,
            content: opt.content || '',
            isCorrect: Boolean(opt.isCorrect),
            displayOrder: opt.displayOrder !== null && opt.displayOrder !== undefined ? Number(opt.displayOrder) : idx + 1,
          };
        }) || [];
        // Older drafts may have fewer options; a locked question must be sent back unchanged
        if (!q.hasAnswers) {
          mappedOptions.push(...emptyOptions().slice(mappedOptions.length).map(o => ({ id: undefined, ...o })));
        }

        reset({
          content: q.content,
          domainId: q.domainId,
          levelId: q.levelId,
          type: q.type as 'MULTIPLE_CHOICE',
          status: q.status,
          options: mappedOptions,
          correctOptionIndex: correctIdx !== null ? Number(correctIdx) : null,
          difficultyIndex: q.difficultyIndex !== null && q.difficultyIndex !== undefined ? Number(q.difficultyIndex) : undefined,
        });
        setSourcePassages(q.sourceChunks || []);
      } else if (!isEdit) {
        reset({
          content: '',
          domainId: 1,
          levelId: 1,
          type: 'MULTIPLE_CHOICE',
          status: 'DRAFT',
          options: emptyOptions(),
          correctOptionIndex: 0,
          difficultyIndex: undefined,
        });
        setHasUnsavedAIData(false);
        setSourcePassages([]);
      }
    }
  }, [open, isEdit, detailData, reset]);

  useEffect(() => {
    if (aiGeneratedData && open) {
      const generatedData = aiGeneratedData.data || aiGeneratedData;
      const isDuplicate = aiGeneratedData.isDuplicate || false;

      let correctIdx = 0;
      const mappedOptions = generatedData.options?.map((opt: any, idx: number) => {
        const isCorrect = String(opt.isCorrect).toLowerCase() === 'true';
        if (isCorrect) correctIdx = idx;
        return {
          content: opt.content || '',
          isCorrect: isCorrect,
          displayOrder: opt.displayOrder !== undefined && opt.displayOrder !== null ? Number(opt.displayOrder) : idx + 1,
        };
      }) || emptyOptions();

      const currentValues = getValues();
      reset({
        ...currentValues,
        domainId: aiGeneratedData.originalDomainId ?? currentValues.domainId,
        levelId: aiGeneratedData.originalLevelId ?? currentValues.levelId,
        content: generatedData.content || '',
        options: mappedOptions,
        correctOptionIndex: correctIdx,
        status: 'DRAFT', // Always DRAFT when AI generated
      });
      setSourcePassages(aiGeneratedData.sourceChunks || []);

      setHasUnsavedAIData(true);
      if (onClearAIData) onClearAIData();
    }
  }, [aiGeneratedData, open, reset, onClearAIData]);

  const saveNewQuestion = (payload: IQuestionRequest) => {
    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success(t('form.successAdd'));
        onClose();
      },
      onError: () => toast.error(t('form.error'))
    });
  };

  const onSubmit = (data: QuestionFormValues) => {
    const payload = {
      ...data,
      options: data.options?.map((opt, idx) => ({
        ...opt,
        isCorrect: idx === data.correctOptionIndex,
        displayOrder: idx + 1,
      })),
      sourceChunkIds: sourcePassages.map((p) => p.chunkId),
    };

    if (isEdit) {
      updateMutation.mutate({ id: questionId!, data: payload as any }, {
        onSuccess: () => {
          toast.success(t('form.successEdit'));
          onClose();
        },
        onError: (error) => toast.error(t(getQuestionErrorKey(error, 'form.error')))
      });
    } else {
      const newQuestion = payload as IQuestionRequest;
      if (!newQuestion.content?.trim()) {
        saveNewQuestion(newQuestion);
        return;
      }
      checkDuplicateMutation.mutate(newQuestion, {
        onSuccess: (res) => {
          if (res.result?.duplicate) {
            setDuplicateWarning({ payload: newQuestion, similar: res.result.similarQuestions });
          } else {
            saveNewQuestion(newQuestion);
          }
        },
        // The check only warns, so a failed check must not block saving
        onError: () => {
          toast.warning(t('form.duplicate.checkFailed'));
          saveNewQuestion(newQuestion);
        }
      });
    }
  };

  const handleStartAI = (appArea: string, notes: string) => {
    if (onAIGenerate) {
      const currentValues = watch();
      onAIGenerate({
        domainId: currentValues.domainId,
        levelId: currentValues.levelId,
        applicationArea: appArea,
        notes: notes
      });
      setAiDialogOpen(false);
      onClose(); // Close the form while generating
    }
  };

  const handlePredictDifficulty = () => {
    const currentValues = getValues();
    if (!currentValues.content) {
      toast.warning(t('ai.predict.warningEmpty'));
      return;
    }
    
    predictMutation.mutate(currentValues as any, {
      onSuccess: (res) => {
        if (res.result && res.result.difficulty_index !== undefined) {
          setValue('difficultyIndex', res.result.difficulty_index, { shouldValidate: true });
          if (res.result.status === 'untrained_mock_mode') {
            toast.info(t('ai.predict.mockMode', { difficulty: res.result.difficulty_index }));
          } else {
            toast.success(t('ai.predict.success', { difficulty: res.result.difficulty_index }));
          }
        } else {
          toast.error(t('ai.predict.errorNoResult'));
        }
      },
      onError: () => toast.error(t('ai.predict.errorConnection'))
    });
  };

  const handleCloseRequest = () => {
    if (isDirty || hasUnsavedAIData) {
      setConfirmCloseOpen(true);
    } else {
      onClose();
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending || checkDuplicateMutation.isPending;

  return (
    <Drawer 
      anchor="right" 
      open={open} 
      onClose={(event, reason) => {
        if (reason === 'backdropClick') return;
        handleCloseRequest();
      }} 
      PaperProps={{ sx: { width: { xs: '100%', sm: 600 } } }}
    >
      <Box display="flex" flexDirection="column" height="100%">
        {/* Header */}
        <Box px={3} py={2} display="flex" alignItems="center" justifyContent="space-between" borderBottom="1px solid" borderColor="divider">
          <Typography variant="h6" fontWeight={600}>
            {isEdit ? t('form.editTitle') : t('form.addTitle')}
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            {!isEdit && (
              <Button 
                variant="outlined" 
                size="small" 
                startIcon={<Icon icon="solar:magic-stick-3-bold-duotone" />}
                onClick={() => setAiDialogOpen(true)}
                color="secondary"
              >
                {t('ai.generateButton')}
              </Button>
            )}
            <IconButton onClick={handleCloseRequest} size="small">
              <Icon icon="solar:close-circle-line-duotone" width={24} />
            </IconButton>
          </Box>
        </Box>

        {/* Content */}
        <Box p={3} flexGrow={1} overflow="auto">
          {isLoadingDetail && isEdit ? (
            <Box display="flex" justifyContent="center" mt={5}>
              <CircularProgress />
            </Box>
          ) : (
            <Stack spacing={3}>
              {isLocked && <Alert severity="info">{t('form.lockedHint')}</Alert>}

              {/* Domain */}
              <Box>
                <Typography variant="subtitle2" fontWeight={600} mb={1}>{t('form.domain')}</Typography>
                <Controller
                  name="domainId"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.domainId} disabled={isLocked}>
                      <Select {...field}>
                        <MenuItem value={1}>{tDomain('1')}</MenuItem>
                        <MenuItem value={2}>{tDomain('2')}</MenuItem>
                        <MenuItem value={3}>{tDomain('3')}</MenuItem>
                        <MenuItem value={4}>{tDomain('4')}</MenuItem>
                      </Select>
                      {errors.domainId && <FormHelperText>{errors.domainId.message}</FormHelperText>}
                    </FormControl>
                  )}
                />
              </Box>

              {/* Level */}
              <Box>
                <Typography variant="subtitle2" fontWeight={600} mb={1}>{t('form.level')}</Typography>
                <Controller
                  name="levelId"
                  control={control}
                  render={({ field }) => (
                    <ToggleButtonGroup
                      color="primary"
                      value={field.value}
                      exclusive
                      disabled={isLocked}
                      onChange={(_, newVal) => { if (newVal !== null) field.onChange(newVal) }}
                      fullWidth
                    >
                      <ToggleButton value={1}>{tLevel('1')}</ToggleButton>
                      <ToggleButton value={2}>{tLevel('2')}</ToggleButton>
                      <ToggleButton value={3}>{tLevel('3')}</ToggleButton>
                    </ToggleButtonGroup>
                  )}
                />
              </Box>

              {/* Content */}
              <Box>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Typography variant="subtitle2" fontWeight={600}>{t('form.content')}</Typography>
                  <IconButton size="small" disabled={isLocked} onClick={() => setExpandModalField('content')}>
                    <Icon icon="solar:maximize-square-line-duotone" width={18} />
                  </IconButton>
                </Box>
                <Controller
                  name="content"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={4}
                      disabled={isLocked}
                      placeholder={t('form.contentPlaceholder')}
                      error={!!errors.content}
                      helperText={errors.content?.message}
                      InputProps={{ sx: { p: 1 } }}
                    />
                  )}
                />
              </Box>

              <SourcePassagesPanel passages={sourcePassages} />

              {/* Type */}
              <Box display="flex" alignItems="center" gap={2}>
                <Typography variant="subtitle2" fontWeight={600}>{t('form.type')}</Typography>
                <Chip 
                  label={t('types.MULTIPLE_CHOICE')} 
                  color="primary" 
                  size="small" 
                  sx={{ fontWeight: 600, borderRadius: 1 }}
                />
              </Box>

              {/* Difficulty Index */}
              <Box>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                  <Typography variant="subtitle2" fontWeight={600}>{t('form.difficultyIndex')}</Typography>
                  <Button 
                    variant="contained" 
                    size="small" 
                    onClick={handlePredictDifficulty}
                    disabled={isLocked || predictMutation.isPending}
                    sx={{ 
                      borderRadius: 8, 
                      textTransform: 'none', 
                      background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)', 
                      boxShadow: 'none',
                      color: 'white'
                    }}
                  >
                    {t('ai.predict.button', '✨ Hệ thống dự đoán')}
                  </Button>
                </Box>
                <Controller
                  name="difficultyIndex"
                  control={control}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="number"
                      disabled={isLocked}
                      placeholder="0.00 - 1.00"
                      inputProps={{ step: 0.01 }}
                      value={field.value ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        field.onChange(val === '' ? undefined : Number(val));
                      }}
                      error={!!error}
                      helperText={error?.message || t('form.difficultyHint', "(0.0 = Cực khó, 1.0 = Cực dễ)")}
                    />
                  )}
                />
              </Box>

              {/* Options */}
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="subtitle2" fontWeight={600}>{t('form.optionsTitle')}</Typography>
                  <Typography variant="caption" color="textSecondary">{t('form.optionsCorrectHint')}</Typography>
                </Box>
                <Stack spacing={2}>
                  {fields.map((item, index) => (
                    <Box key={item.id} display="flex" alignItems="center" gap={1}>
                      <Radio
                        checked={watchCorrectIndex === index}
                        disabled={isLocked}
                        onChange={() => setValue('correctOptionIndex', index, { shouldValidate: true })}
                      />
                      <Controller
                        name={`options.${index}.content`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                          <TextField
                            {...field}
                            fullWidth
                            multiline
                            size="small"
                            disabled={isLocked}
                            placeholder={t('form.optionPlaceholder')}
                            error={!!error}
                            helperText={error?.message}
                          />
                        )}
                      />
                    </Box>
                  ))}
                  {errors.options?.root?.message && <FormHelperText error>{errors.options.root.message}</FormHelperText>}
                  {/* Fallback in case RHF puts it directly on options */}
                  {errors.options?.message && <FormHelperText error>{errors.options.message}</FormHelperText>}
                  {errors.correctOptionIndex && <FormHelperText error>{errors.correctOptionIndex.message}</FormHelperText>}
                </Stack>
              </Box>

              {/* Status */}
              <Box>
                <Typography variant="subtitle2" fontWeight={600} mb={1}>{t('form.status')}</Typography>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <Select {...field}>
                        <MenuItem value="DRAFT" disabled={!canBeDraft}>{t('status.DRAFT')}</MenuItem>
                        <MenuItem value="PUBLISHED">{t('status.PUBLISHED')}</MenuItem>
                        <MenuItem value="REJECTED">{t('status.REJECTED')}</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Box>

            </Stack>
          )}
        </Box>

        {/* Footer */}
        <Box px={3} py={2} borderTop="1px solid" borderColor="divider" display="flex" justifyContent="flex-end" gap={2}>
          <Button onClick={handleCloseRequest} color="inherit" disabled={isSaving}>
            {t('form.cancel')}
          </Button>
          <Button onClick={handleSubmit(onSubmit)} variant="contained" color="primary" disabled={isSaving || isLoadingDetail}>
            {isSaving ? <CircularProgress size={24} color="inherit" /> : t('form.save')}
          </Button>
        </Box>
      </Box>

      {/* Extracted Modals */}
      <AIGenerateDialog 
        open={aiDialogOpen} 
        onClose={() => setAiDialogOpen(false)} 
        onGenerate={handleStartAI} 
      />

      <ConfirmCloseDialog 
        open={confirmCloseOpen} 
        onClose={() => setConfirmCloseOpen(false)} 
        onConfirm={() => {
          setConfirmCloseOpen(false);
          onClose();
        }} 
      />

      <DuplicateWarningDialog
        similar={duplicateWarning?.similar ?? null}
        onClose={() => setDuplicateWarning(null)}
        onConfirm={() => {
          if (duplicateWarning) saveNewQuestion(duplicateWarning.payload);
          setDuplicateWarning(null);
        }}
      />

      {expandModalField && (
        <ExpandFieldModal
          open={Boolean(expandModalField)}
          onClose={() => setExpandModalField(null)}
          title={t('form.content')}
          placeholder={t('form.contentPlaceholder')}
          name={expandModalField}
          control={control}
        />
      )}
    </Drawer>
  );
}
