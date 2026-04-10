import { VscFiles, VscSearch, VscSourceControl, VscDebugAlt, VscExtensions, VscAccount, VscSettingsGear } from 'react-icons/vsc';

/**
 * ActivityBar — The far-left vertical icon bar in VS Code.
 */
export default function ActivityBar({ activeTab, onTabChange }) {
  const topIcons = [
    { id: 'Files', Icon: VscFiles, title: 'Explorer' },
    { id: 'Search', Icon: VscSearch, title: 'Search' },
    { id: 'SourceControl', Icon: VscSourceControl, title: 'Source Control' },
    { id: 'RunDebug', Icon: VscDebugAlt, title: 'Run and Debug' },
    { id: 'Extensions', Icon: VscExtensions, title: 'Extensions' },
  ];

  const bottomIcons = [
    { id: 'Account', Icon: VscAccount, title: 'Account' },
    { id: 'Settings', Icon: VscSettingsGear, title: 'Settings' },
  ];

  return (
    <div className="w-[48px] h-full bg-[#333333] flex flex-col items-center py-2 shrink-0 select-none">
      {/* Top Icons */}
      <div className="flex flex-col gap-1 w-full flex-1">
        {topIcons.map(({ id, Icon, title }) => (
          <div
            key={id}
            title={title}
            className={`h-12 w-full flex items-center justify-center cursor-pointer transition-colors relative
              ${activeTab === id ? 'text-white border-l-2 border-white' : 'text-[#858585] hover:text-white'}`}
            onClick={() => onTabChange(id)}
          >
            <Icon className="text-[24px]" />
          </div>
        ))}
      </div>

      {/* Bottom Icons */}
      <div className="flex flex-col gap-1 w-full">
        {bottomIcons.map(({ id, Icon, title }) => (
          <div
            key={id}
            title={title}
            className="h-12 w-full flex items-center justify-center cursor-pointer text-[#858585] hover:text-white transition-colors"
          >
            <Icon className="text-[24px]" />
          </div>
        ))}
      </div>
    </div>
  );
}
