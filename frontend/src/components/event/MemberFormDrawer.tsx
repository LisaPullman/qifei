import { useEffect, useMemo, useState } from 'react';
import { Drawer, Select, Input, Button, Alert, App as AntApp } from 'antd';
import { Plus, UserPlus } from 'lucide-react';

import type { EventDictionaries, EventMemberView } from '../../services/eventApi';
import { addEventInstructor, lookupEventInstructors } from '../../services/eventApi';

export interface MemberFormValues {
  name: string;
  studentNo: string;
  idNumber: string;
  phone: string;
  ageGroupId: number | null;
  instructorId: number | null;
  subjectIds: number[];
  /** 新教官姓名（无匹配教官时创建） */
  newInstructorName: string;
  newInstructorNo: string;
}

interface MemberFormDrawerProps {
  open: boolean;
  onClose: () => void;
  teamCode: string;
  /** 乐观锁：创建教官也是写操作，必须携带当前版本号 */
  lastSeenVersion: number;
  dict: EventDictionaries | null;
  editing: EventMemberView | null;
  onSubmit: (values: MemberFormValues) => Promise<void>;
  /** 抽屉内产生了团队级写操作（如新建教官）后通知父组件刷新 version */
  onTeamMutated?: () => void;
}

const emptyValues: MemberFormValues = {
  name: '',
  studentNo: '',
  idNumber: '',
  phone: '',
  ageGroupId: null,
  instructorId: null,
  subjectIds: [],
  newInstructorName: '',
  newInstructorNo: '',
};

/**
 * 学员行编辑抽屉（Ant Design Drawer，spec 10.8）。
 * 科目选择前端实时校验：总数 ≤ 3、技术 ≤ 2、文化 ≤ 1、学段匹配。
 */
const MemberFormDrawer = ({ open, onClose, teamCode, lastSeenVersion, dict, editing, onSubmit, onTeamMutated }: MemberFormDrawerProps) => {
  const { message } = AntApp.useApp();
  const [values, setValues] = useState<MemberFormValues>(emptyValues);
  const [submitting, setSubmitting] = useState(false);
  const [instructorOptions, setInstructorOptions] = useState<Array<{ id: number; name: string; instructorNo: string | null }>>([]);
  const [creatingInstructor, setCreatingInstructor] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setValues({
        name: editing.name,
        studentNo: editing.studentNo ?? '',
        idNumber: '', // 出于安全不回传身份证；留空表示不修改
        phone: editing.phone ?? '',
        ageGroupId: editing.ageGroup?.id ?? null,
        instructorId: editing.instructor?.id ?? null,
        subjectIds: editing.subjects.map((s) => s.id),
        newInstructorName: '',
        newInstructorNo: '',
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, editing]);

  // 初始教官联想列表
  useEffect(() => {
    if (!open || !teamCode) return;
    lookupEventInstructors(teamCode, '')
      .then((list) => setInstructorOptions(list))
      .catch(() => undefined);
  }, [open, teamCode]);

  const selectedSegment = useMemo(
    () => dict?.ageGroups.find((g) => g.id === values.ageGroupId)?.segment ?? null,
    [dict, values.ageGroupId]
  );

  const selectionError = useMemo(() => {
    const subjects = (dict?.subjects ?? []).filter((s) => values.subjectIds.includes(s.id));
    if (subjects.length > 3) return '科目总数不能超过 3 个';
    const tech = subjects.filter((s) => s.category === 'TECH').length;
    const cultural = subjects.filter((s) => s.category === 'CULTURAL').length;
    if (tech > 2) return '技术类科目最多选择 2 个';
    if (cultural > 1) return '文化类（解说口才）最多选择 1 个';
    if (selectedSegment) {
      const bad = subjects.find((s) => !s.allowedSegments.includes(selectedSegment));
      if (bad) return `科目「${bad.name}」不允许该组别学段报名`;
    }
    return null;
  }, [dict, values.subjectIds, selectedSegment]);

  const handleInstructorSearch = async (keyword: string) => {
    try {
      const list = await lookupEventInstructors(teamCode, keyword);
      setInstructorOptions(list);
    } catch {
      // 联想失败保持现有列表
    }
  };

  const handleCreateInstructor = async () => {
    if (!values.newInstructorName.trim()) {
      message.warning('请输入教官姓名');
      return;
    }
    setCreatingInstructor(true);
    try {
      const created = await addEventInstructor(teamCode, {
        name: values.newInstructorName.trim(),
        instructorNo: values.newInstructorNo.trim() || null,
        lastSeenVersion,
      });
      setInstructorOptions((prev) => [
        { id: created.instructorId, name: values.newInstructorName.trim(), instructorNo: values.newInstructorNo || null },
        ...prev,
      ]);
      setValues((prev) => ({
        ...prev,
        instructorId: created.instructorId,
        newInstructorName: '',
        newInstructorNo: '',
      }));
      // 创建教官使 team.version +1，通知父组件刷新，否则提交学员会 409
      onTeamMutated?.();
      message.success('教官已添加');
    } catch (err: any) {
      message.error(err?.message || '教官添加失败');
    } finally {
      setCreatingInstructor(false);
    }
  };

  const handleSubmit = async () => {
    if (!values.name.trim()) return message.warning('请输入学员姓名');
    if (!values.ageGroupId) return message.warning('请选择组别');
    if (values.subjectIds.length === 0) return message.warning('至少选择 1 个科目');
    if (selectionError) return message.warning(selectionError);
    if (!editing && !/^\d{15}$|^\d{17}[\dXx]$/.test(values.idNumber.trim())) {
      return message.warning('请输入正确的身份证号（15 或 18 位）');
    }
    setSubmitting(true);
    try {
      await onSubmit(values);
      onClose();
    } catch (err: any) {
      message.error(err?.message || '保存失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      title={editing ? `编辑学员：${editing.name}` : '添加学员'}
      open={open}
      onClose={onClose}
      width={typeof window !== 'undefined' && window.innerWidth < 640 ? '100%' : 480}
      styles={{ header: { padding: '20px 24px', fontSize: 17, fontWeight: 600 }, body: { padding: '20px 24px', background: 'transparent' } }}
      destroyOnClose
      footer={
        <div className="flex justify-end gap-3">
          <Button onClick={onClose}>取消</Button>
          <Button type="primary" loading={submitting} onClick={handleSubmit}>
            {editing ? '保存修改' : '添加学员'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-white/65 mb-2">姓名 *</label>
          <Input
            value={values.name}
            onChange={(e) => setValues((p) => ({ ...p, name: e.target.value }))}
            placeholder="学员姓名"
            maxLength={40}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[13px] font-medium text-white/65 mb-2">学员 ID 号</label>
            <Input
              value={values.studentNo}
              onChange={(e) => setValues((p) => ({ ...p, studentNo: e.target.value }))}
              placeholder="选填"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-white/65 mb-2">联系电话</label>
            <Input
              value={values.phone}
              onChange={(e) => setValues((p) => ({ ...p, phone: e.target.value }))}
              placeholder="选填"
            />
          </div>
        </div>
        <div>
          <label className="block text-[13px] font-medium text-white/65 mb-2">
            身份证号 {editing ? '（留空表示不修改）' : '*'}
          </label>
          <Input
            value={values.idNumber}
            onChange={(e) => setValues((p) => ({ ...p, idNumber: e.target.value }))}
            placeholder={editing ? '留空保持原身份证不变' : '15 或 18 位身份证号'}
            maxLength={18}
          />
          {editing && (
            <p className="text-xs text-gray-500 mt-1">当前：{editing.idNumberMasked || '未填写'}</p>
          )}
        </div>
        <div>
          <label className="block text-[13px] font-medium text-white/65 mb-2">组别 *</label>
          <Select
            className="w-full"
            value={values.ageGroupId ?? undefined}
            onChange={(id) => setValues((p) => ({ ...p, ageGroupId: id }))}
            placeholder="选择组别（按学段+性别划分）"
            options={(dict?.ageGroups ?? []).map((g) => ({ value: g.id, label: g.name }))}
            showSearch
            optionFilterProp="label"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-white/65 mb-2">科目 *（技术类 ≤ 2，解说口才 ≤ 1，总数 ≤ 3）</label>
          <Select
            className="w-full"
            mode="multiple"
            value={values.subjectIds}
            onChange={(ids) => setValues((p) => ({ ...p, subjectIds: ids }))}
            placeholder={values.ageGroupId ? '选择科目' : '请先选择组别'}
            disabled={!values.ageGroupId}
            options={(dict?.subjects ?? [])
              .filter((s) => !selectedSegment || s.allowedSegments.includes(selectedSegment))
              .map((s) => ({
                value: s.id,
                label: `${s.name}${s.category === 'CULTURAL' ? '（文化）' : ''}`,
              }))}
          />
          {selectionError && (
            <Alert type="warning" message={selectionError} showIcon className="mt-2" />
          )}
        </div>

        <div>
          <label className="block text-[13px] font-medium text-white/65 mb-2">指导教官 *</label>
          <Select
            className="w-full"
            value={values.instructorId ?? undefined}
            onSearch={handleInstructorSearch}
            searchValue={undefined}
            onChange={(id) => setValues((p) => ({ ...p, instructorId: id }))}
            onClear={() => setValues((p) => ({ ...p, instructorId: null }))}
            allowClear
            showSearch
            placeholder="搜索同单位教官"
            optionFilterProp="label"
            options={instructorOptions.map((i) => ({
              value: i.id,
              label: `${i.name}${i.instructorNo ? `（${i.instructorNo}）` : ''}`,
            }))}
          />
          <div className="flex gap-2 mt-2">
            <Input
              size="small"
              value={values.newInstructorName}
              onChange={(e) => setValues((p) => ({ ...p, newInstructorName: e.target.value }))}
              placeholder="新教官姓名"
            />
            <Input
              size="small"
              value={values.newInstructorNo}
              onChange={(e) => setValues((p) => ({ ...p, newInstructorNo: e.target.value }))}
              placeholder="教官 ID 号（选填）"
              className="max-w-[140px]"
            />
            <Button size="small" icon={<Plus className="w-3 h-3" />} loading={creatingInstructor} onClick={handleCreateInstructor}>
              新增
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <UserPlus className="w-3 h-3" /> 教官在同一参赛单位内可被多名学员复用
          </p>
        </div>
      </div>
    </Drawer>
  );
};

export default MemberFormDrawer;
