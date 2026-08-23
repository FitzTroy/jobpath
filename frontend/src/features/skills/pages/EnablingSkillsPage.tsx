import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SkillReferenceDetail from "../components/SkillReferenceDetail";
import {
  fetchEnablingSkillById,
  type EnablingSkill,
} from "../../../services/api/api";

export default function EnablingSkillsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [skill, setSkill] = useState<EnablingSkill | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const skillId = searchParams.get("skillId");

  useEffect(() => {
    let cancelled = false;

    async function loadSkill() {
      if (!skillId) {
        setLoading(false);
        setError("Missing skillId.");
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await fetchEnablingSkillById(skillId);
        if (!cancelled) setSkill(data);
      } catch {
        if (!cancelled) {
          setError("Failed to load enabling skill.");
          setSkill(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSkill();
    return () => {
      cancelled = true;
    };
  }, [skillId]);

  const levelOrder = useMemo(() => ["Basic", "Intermediate", "Advanced"], []);
  const levels = useMemo(
    () =>
      levelOrder.map(
        (level) =>
          skill?.proficiencyLevels.find((item) => item.level === level) ?? null,
      ),
    [levelOrder, skill],
  );

  return (
    <SkillReferenceDetail
      kind="Enabling"
      title={skill?.title}
      category={skill?.category}
      relatedCategory={skill?.relatedCategory}
      description={skill?.description}
      rangeOfApplication={skill?.rangeOfApplication}
      levelOrder={levelOrder}
      levels={levels}
      loading={loading}
      error={error}
      onBack={() => navigate(-1)}
    />
  );
}
