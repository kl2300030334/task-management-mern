
import Badge from '../ui/Badge.jsx';
import {
  priorityBadgeVariant,
  priorityLabel,
  statusBadgeVariant,
  statusLabel,
} from '../../utils/taskUtils.js';

export function StatusBadge({ status }) {
  return <Badge variant={statusBadgeVariant(status)}>{statusLabel(status)}</Badge>;
}

export function PriorityBadge({ priority }) {
  return <Badge variant={priorityBadgeVariant(priority)}>{priorityLabel(priority)}</Badge>;
}

export default { StatusBadge, PriorityBadge };
