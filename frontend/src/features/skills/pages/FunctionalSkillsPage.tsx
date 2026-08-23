import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SkillReferenceDetail from "../components/SkillReferenceDetail";
import {
  fetchFunctionalSkillById,
  type FunctionalSkill,
} from "../../../services/api/api";

export default function FunctionalSkillsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [skill, setSkill] = useState<FunctionalSkill | null>(null);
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
        const data = await fetchFunctionalSkillById(skillId);
        if (!cancelled) setSkill(data);
      } catch {
        if (!cancelled) {
          setError("Failed to load functional skill.");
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

  const levelOrder = useMemo(() => ["1", "2", "3", "4", "5", "6"], []);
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
      kind="Functional"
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
