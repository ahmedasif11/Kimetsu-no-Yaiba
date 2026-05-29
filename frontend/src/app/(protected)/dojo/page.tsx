import MasterGuidance from '@/components/dojo/master-guidance';
import SoulSync from '@/components/dojo/soul-sync';
import TrainingModules from '@/components/dojo/training-modules';
import MasteryUnlocks from '@/components/dojo/mastery-unlocks';
import DojoHashScroll from '@/components/dojo/dojo-hash-scroll';

export default function DojoPage() {
  return (
    <div className="relative overflow-y-auto custom-scrollbar">
      <DojoHashScroll />
      <header className="mb-12">
        <span className="font-label-sm text-label-sm text-primary uppercase tracking-[0.4em] mb-2 block">
          Training Grounds
        </span>
        <h2 className="font-display-xl text-display-xl text-on-surface uppercase italic drop-shadow-lg">
          PATH OF THE <span className="text-primary">APPRENTICE</span>
        </h2>
      </header>

      {/* Master Guidance & Soul Sync Section */}
      <div className="grid grid-cols-12 gap-gutter mb-12">
        <div className="col-span-12 lg:col-span-8">
          <MasterGuidance />
        </div>
        <div className="col-span-12 lg:col-span-4">
          <SoulSync />
        </div>
      </div>

      {/* Training Modules */}
      <TrainingModules />

      {/* Mastery Unlock Preview */}
      <MasteryUnlocks />
    </div>
  );
}