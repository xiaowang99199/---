import { getCurrentDomain } from '../config/api';

export default function DomainInfo() {
  return (
    <div className="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded text-xs">
      <p>当前域名: {getCurrentDomain()}</p>
    </div>
  );
}
