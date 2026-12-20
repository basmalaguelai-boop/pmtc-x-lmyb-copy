// LabRouter — routes to the right interactive simulator per chapter using curriculum mapping.
import ChemistrySandbox from "./ChemistrySandbox";
import CircuitEditor from "./CircuitEditor";
import InteractiveCell from "./InteractiveCell";
import DNABuilder from "./DNABuilder";
import MoleculeBuilder from "./MoleculeBuilder";
import ProjectileSim from "./ProjectileSim";
import SeismographSim from "./SeismographSim";
import VolcanoSim from "./VolcanoSim";
import GreenhouseSim from "./GreenhouseSim";
import NeuronSim from "./NeuronSim";
import HeartSim from "./HeartSim";
import ImmunitySim from "./ImmunitySim";
import KaryotypeSim from "./KaryotypeSim";
import GeneticsCrossSim from "./GeneticsCrossSim";
import SelectionSim from "./SelectionSim";
import PhotosynthesisSim from "./PhotosynthesisSim";
import DensityBalance from "./DensityBalance";
import AtomModelSim from "./AtomModelSim";
import OscilloscopeSim from "./OscilloscopeSim";
import RefractionSim from "./RefractionSim";
import LensSim from "./LensSim";
import ArchimedesSim from "./ArchimedesSim";
import OhmLawSim from "./OhmLawSim";
import IonBuilderSim from "./IonBuilderSim";
import StateChangeSim from "./StateChangeSim";
import GravityCompareSim from "./GravityCompareSim";
import PrismSim from "./PrismSim";
import RollercoasterSim from "./RollercoasterSim";
import ErosionSim from "./ErosionSim";
import DigestionSim from "./DigestionSim";
import PhylogenySim from "./PhylogenySim";
import TectonicsSim from "./TectonicsSim";
import ChromatoSim from "./ChromatoSim";
import ReactionBalanceSim from "./ReactionBalanceSim";
import DynamometerSim from "./DynamometerSim";
import NeurotoxinsSim from "./NeurotoxinsSim";
import AntisepticSim from "./AntisepticSim";
import DnaReplicationSim from "./DnaReplicationSim";
import TranscriptionSim from "./TranscriptionSim";
import EnzymeSim from "./EnzymeSim";
import MeiosisSim from "./MeiosisSim";
import HormonesSim from "./HormonesSim";
import MicrobioteSim from "./MicrobioteSim";
import SarcomereSim from "./SarcomereSim";
import RadioactiveDecaySim from "./RadioactiveDecaySim";
import ElectronConfigSim from "./ElectronConfigSim";
import LewisDiagramSim from "./LewisDiagramSim";
import NuclearSim from "./NuclearSim";
import TitrationSim from "./TitrationSim";
import EquilibriumSim from "./EquilibriumSim";
import ChronophotoSim from "./ChronophotoSim";
import InertiaSim from "./InertiaSim";
import KeplerSim from "./KeplerSim";
import DopplerSim from "./DopplerSim";
import CalorimeterSim from "./CalorimeterSim";
import GasPistonSim from "./GasPistonSim";
import BiodiversityCountSim from "./BiodiversityCountSim";
import GeneticDriftSim from "./GeneticDriftSim";
import MetabolismSim from "./MetabolismSim";
import InnateImmunitySim from "./InnateImmunitySim";
import ReflexArcSim from "./ReflexArcSim";
import PlantAnatomySim from "./PlantAnatomySim";
import DissolutionSim from "./DissolutionSim";
import MoleConverterSim from "./MoleConverterSim";
import VseprSim from "./VseprSim";
import RedoxSim from "./RedoxSim";
import DaniellCellSim from "./DaniellCellSim";
import EnergyMeterSim from "./EnergyMeterSim";
import LightSpeedSim from "./LightSpeedSim";
import WaveTankSim from "./WaveTankSim";
import Newton2Sim from "./Newton2Sim";
import IceCoreSim from "./IceCoreSim";
import StressAxisSim from "./StressAxisSim";
import KineticsSim from "./KineticsSim";
import GravitationSim from "./GravitationSim";
import SoilColumnSim from "./SoilColumnSim";
import AgrosystemSim from "./AgrosystemSim";
import HydrocarbonSim from "./HydrocarbonSim";
import DnaSequencerSim from "./DnaSequencerSim";
import AdaptiveImmunitySim from "./AdaptiveImmunitySim";
import MeiosisAbnormalSim from "./MeiosisAbnormalSim";
import EndosymbiosisSim from "./EndosymbiosisSim";
import GeoStrataSim from "./GeoStrataSim";
import PureMixtureSim from "./PureMixtureSim";
import DilutionSim from "./DilutionSim";
import ReactionTableSim from "./ReactionTableSim";
import AdvancementSim from "./AdvancementSim";
import ConductivitySim from "./ConductivitySim";
import Lewis3DSim from "./Lewis3DSim";
import PolaritySim from "./PolaritySim";
import DissolutionIonsSim from "./DissolutionIonsSim";
import SynthesisSim from "./SynthesisSim";
import SpectroSim from "./SpectroSim";
import HalfLifeSim from "./HalfLifeSim";
import PredominanceSim from "./PredominanceSim";
import PhTitrationSim from "./PhTitrationSim";
import ElectrolysisSim from "./ElectrolysisSim";
import OrganicMechanismSim from "./OrganicMechanismSim";
import ReferentialSim from "./ReferentialSim";
import VelocityVectorsSim from "./VelocityVectorsSim";
import SpectroscopeSim from "./SpectroscopeSim";
import UltrasoundSim from "./UltrasoundSim";
import VectorsSim from "./VectorsSim";
import ElectricFieldSim from "./ElectricFieldSim";
import OrbitSim from "./OrbitSim";
import WorkSim from "./WorkSim";
import FrictionSim from "./FrictionSim";
import JouleSim from "./JouleSim";
import WavelengthSim from "./WavelengthSim";
import LensConjugationSim from "./LensConjugationSim";
import AccelerationFieldSim from "./AccelerationFieldSim";
import DiffractionSim from "./DiffractionSim";
import TelescopeSim from "./TelescopeSim";
import PhotoelectricSim from "./PhotoelectricSim";
import QuantumTransitionSim from "./QuantumTransitionSim";
import Lab3DViewer from "@/components/lab3d/Lab3DViewer";
import LabShell from "./LabShell";
import { getLabForChapter } from "@/lib/curriculumLabs";

// Component registry — maps labo_component_id to React component.
const LAB_COMPONENTS = {
  // SVT
  svt_dna_alleles: DNABuilder,
  svt_microscope: InteractiveCell,
  svt_seismograph: SeismographSim,
  svt_volcano: VolcanoSim,
  svt_greenhouse: GreenhouseSim,
  svt_erosion: ErosionSim,
  svt_digestion: DigestionSim,
  svt_neuron: NeuronSim,
  svt_heart: HeartSim,
  svt_immunity: ImmunitySim,
  svt_karyotype: KaryotypeSim,
  svt_genetics_cross: GeneticsCrossSim,
  svt_phylogeny: PhylogenySim,
  svt_selection: SelectionSim,
  svt_photosynthesis: PhotosynthesisSim,
  svt_tectonics: TectonicsSim,
  svt_neurotoxins: NeurotoxinsSim,
  svt_antiseptic: AntisepticSim,
  svt_dna_replication: DnaReplicationSim,
  svt_transcription: TranscriptionSim,
  svt_enzyme: EnzymeSim,
  svt_meiosis: MeiosisSim,
  svt_hormones: HormonesSim,
  svt_microbiote: MicrobioteSim,
  svt_sarcomere: SarcomereSim,
  svt_radioactive_decay: RadioactiveDecaySim,
  svt_biodiversity_count: BiodiversityCountSim,
  svt_genetic_drift: GeneticDriftSim,
  svt_metabolism: MetabolismSim,
  svt_innate_immunity: InnateImmunitySim,
  svt_reflex_arc: ReflexArcSim,
  svt_plant_anatomy: PlantAnatomySim,
  svt_ice_core: IceCoreSim,
  svt_stress_axis: StressAxisSim,
  svt_soil_column: SoilColumnSim,
  svt_agrosystem: AgrosystemSim,
  svt_hydrocarbon: HydrocarbonSim,
  svt_dna_sequencer: DnaSequencerSim,
  svt_adaptive_immunity: AdaptiveImmunitySim,
  svt_meiosis_abnormal: MeiosisAbnormalSim,
  svt_endosymbiosis: EndosymbiosisSim,
  svt_geo_strata: GeoStrataSim,
  // Chimie
  chim_molecule_builder: MoleculeBuilder,
  chim_ph_tester: ChemistrySandbox,
  chim_mixture: ChemistrySandbox,
  chim_density_balance: DensityBalance,
  chim_state_change: StateChangeSim,
  chim_ion_builder: IonBuilderSim,
  chim_reaction_balance: ReactionBalanceSim,
  chim_atom_model: AtomModelSim,
  chim_chromato: ChromatoSim,
  chim_electron_config: ElectronConfigSim,
  chim_lewis_diagram: LewisDiagramSim,
  chim_nuclear: NuclearSim,
  chim_titration: TitrationSim,
  chim_equilibrium: EquilibriumSim,
  chim_dissolution: DissolutionSim,
  chim_mole_converter: MoleConverterSim,
  chim_vsepr: VseprSim,
  chim_redox: RedoxSim,
  chim_daniell_cell: DaniellCellSim,
  chim_kinetics: KineticsSim,
  chim_pure_mixture: PureMixtureSim,
  chim_dilution: DilutionSim,
  chim_reaction_table: ReactionTableSim,
  chim_advancement: AdvancementSim,
  chim_conductivity: ConductivitySim,
  chim_lewis_3d: Lewis3DSim,
  chim_polarity: PolaritySim,
  chim_dissolution_ions: DissolutionIonsSim,
  chim_synthesis: SynthesisSim,
  chim_spectro: SpectroSim,
  chim_half_life: HalfLifeSim,
  chim_predominance: PredominanceSim,
  chim_ph_titration: PhTitrationSim,
  chim_electrolysis: ElectrolysisSim,
  chim_organic_mechanism: OrganicMechanismSim,
  // Physique
  phys_circuit_builder: CircuitEditor,
  phys_projectile: ProjectileSim,
  phys_ohm_law: OhmLawSim,
  phys_dynamometer: DynamometerSim,
  phys_gravity_compare: GravityCompareSim,
  phys_oscilloscope: OscilloscopeSim,
  phys_refraction: RefractionSim,
  phys_lens: LensSim,
  phys_archimedes: ArchimedesSim,
  phys_prism: PrismSim,
  phys_rollercoaster: RollercoasterSim,
  phys_chronophoto: ChronophotoSim,
  phys_inertia: InertiaSim,
  phys_kepler: KeplerSim,
  phys_doppler: DopplerSim,
  phys_calorimeter: CalorimeterSim,
  phys_gas_piston: GasPistonSim,
  phys_energy_meter: EnergyMeterSim,
  phys_light_speed: LightSpeedSim,
  phys_wave_tank: WaveTankSim,
  phys_newton2: Newton2Sim,
  phys_gravitation: GravitationSim,
  phys_referential: ReferentialSim,
  phys_velocity_vectors: VelocityVectorsSim,
  phys_spectroscope: SpectroscopeSim,
  phys_ultrasound: UltrasoundSim,
  phys_vectors: VectorsSim,
  phys_electric_field: ElectricFieldSim,
  phys_orbit: OrbitSim,
  phys_work: WorkSim,
  phys_friction: FrictionSim,
  phys_joule: JouleSim,
  phys_wavelength: WavelengthSim,
  phys_lens_conjugation: LensConjugationSim,
  phys_acceleration_field: AccelerationFieldSim,
  phys_diffraction: DiffractionSim,
  phys_telescope: TelescopeSim,
  phys_photoelectric: PhotoelectricSim,
  phys_quantum_transition: QuantumTransitionSim,
};

export default function LabRouter({ chapter, subject, subSubject, onBack }) {
  const lab = getLabForChapter(chapter);

  if (lab) {
    const Component = LAB_COMPONENTS[lab.labo_component_id];
    if (Component) return <Component chapter={chapter} onBack={onBack} />;

    return (
      <LabShell title="Labo en preparation" description={lab.chapitre_titre} onBack={onBack}>
        {({ dark }) => (
          <div className={`h-full flex flex-col items-center justify-center p-6 ${dark ? "bg-slate-900" : "bg-slate-50"}`}>
            <span className="text-6xl mb-4">🔬</span>
            <h2 className={`font-heading font-bold text-lg ${dark ? "text-white" : "text-slate-900"}`}>Labo en preparation</h2>
            <p className={`text-sm ${dark ? "text-slate-400" : "text-slate-500"} text-center max-w-xs mt-2`}>
              Le simulateur interactif <span className="font-bold text-amber-400">{lab.labo_component_id}</span> pour ce chapitre est en cours de developpement.
            </p>
            <div className={`mt-4 px-4 py-2 rounded-xl text-xs ${dark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}>
              <p className="font-bold">{lab.theme}</p>
              <p>{lab.sequence} - Chapitre {lab.chapitre_numero}</p>
            </div>
          </div>
        )}
      </LabShell>
    );
  }

  // Legacy routing
  const c = (chapter || "").toLowerCase();
  if (subSubject === "chimie") {
    if (c.includes("reaction") || c.includes("acide") || c.includes("combustion") || c.includes("oxydor"))
      return <ChemistrySandbox chapter={chapter} onBack={onBack} />;
    return <Lab3DViewer chapter={chapter} subject={subject} subSubject={subSubject} onBack={onBack} />;
  }
  if (subSubject === "physique") {
    if (c.includes("electri") || c.includes("circuit"))
      return <CircuitEditor chapter={chapter} onBack={onBack} />;
    return <Lab3DViewer chapter={chapter} subject={subject} subSubject={subSubject} onBack={onBack} />;
  }
  if (c.includes("cellule") || c.includes("vivant") || c.includes("ecosysteme") || c.includes("biodiversite"))
    return <InteractiveCell chapter={chapter} onBack={onBack} />;
  return <Lab3DViewer chapter={chapter} subject={subject} subSubject={subSubject} onBack={onBack} />;
}