import { Flag } from 'lucide-react';

interface PriorityProps {
  isHigh: boolean;
  onChange: (isHigh: boolean) => void;
}

// A real checkbox for the keyboard and screen readers, drawn as a piece of yellow paper
function Priority({ isHigh, onChange }: PriorityProps) {
  return (
    <label className={isHigh ? 'pill pill--yellow' : 'pill'}>
      <input
        type="checkbox"
        className="unseen"
        checked={isHigh}
        onChange={(event) => onChange(event.target.checked)}
      />
      <Flag size={18} fill={isHigh ? 'currentColor' : 'none'} />
      High priority
    </label>
  );
}

export default Priority;
