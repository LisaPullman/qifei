import { useEffect, useState } from 'react';
import { Award, BadgeCheck } from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { api } from '../services/api';

const Awards = () => {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [certRes, badgeRes] = await Promise.all([
          api.get('/awards/certificates'),
          api.get('/awards/badges')
        ]);
        setCertificates(certRes.data);
        setBadges(badgeRes.data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen">
      <Breadcrumb title="证书与勋章" description="记录孩子的成长成就" />

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <Loading />
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="glass-effect rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-cyan-400" />
                证书
              </div>
              <div className="space-y-3">
                {certificates.map((cert) => (
                  <div key={cert.id} className="bg-white/5 rounded-xl p-4">
                    <div className="font-semibold">{cert.title}</div>
                    <div className="text-xs text-gray-400">{cert.student?.name}</div>
                  </div>
                ))}
                {certificates.length === 0 && (
                  <div className="text-gray-400 text-sm">暂无证书</div>
                )}
              </div>
            </div>

            <div className="glass-effect rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <BadgeCheck className="w-5 h-5 text-cyan-400" />
                勋章
              </div>
              <div className="space-y-3">
                {badges.map((badge) => (
                  <div key={badge.id} className="bg-white/5 rounded-xl p-4">
                    <div className="font-semibold">{badge.badgeName}</div>
                    <div className="text-xs text-gray-400">{badge.student?.name}</div>
                  </div>
                ))}
                {badges.length === 0 && <div className="text-gray-400 text-sm">暂无勋章</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Awards;
