import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid, Line } from '@react-three/drei'
import { computeFK } from './fk.js'

const DEG = Math.PI / 180;
const LINK_COLORS = ['#2196f3', '#4caf50', '#f44336', '#ff9800', '#9c27b0', '#00bcd4']
const btnStyle = {
  background: 'rgba(255,255,255,0.1)',
  border: '1px solid rgba(255,255,255,0.2)',
  color: 'white',
  padding: '4px 10px',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '12px'
}

function AxisIndicator({ type }){
  if(type === 'revolute'){
    return(
      <Line
        points={[[0, -0.25, 0], [0, 0.25, 0]]}
        color="cyan"
        lineWidth={2}
        dashed={true}
        dashSize={0.05}
        gapSize={0.03}
      />
    )
  }

  return(
    <Line
        points={[[0, -0.3, 0], [0, 0.3, 0]]}
        color="hotpink"
        lineWidth={3}
      />
  )
}

function Link({ linkLength, color, type, value, children }) {
  return(
    <group rotation={type === 'revolute' ? [0, 0, value] : [0, 0, 0]} position={type === 'prismatic' ? [0, value, 0] : [0, 0, 0]}>
      {/* Physical joint */}
      {type === 'revolute' ? (
        <mesh>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color={"orange"} />
        </mesh>
      ) : (
        <mesh>
        <boxGeometry args={[0.22, 0.1, 0.22]} />
        <meshStandardMaterial color={"hotpink"} />
      </mesh>
      )}

      {/* Axis indicator */}
      <AxisIndicator type={type} />

    {/* Prismatic joint extension */}

      {type === 'prismatic' && value > 0 && (
        <mesh position={[0, -value / 2, 0]}>
          <cylinderGeometry args={[0.05, 0.05, value, 16]} />
          <meshStandardMaterial color = {color} opacity={0.7} transparent />
        </mesh>
      )}

      {/* Link solid */}

      <mesh position={[0, linkLength/2, 0]}>
        <cylinderGeometry args={[0.08, 0.08, linkLength, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <group position={[0, linkLength, 0]}>
        {children}
      </group>
    </group>
  )
}

function ArmChain({joints, index, colors}){
  if(index >= joints.length)
    return(
      <mesh>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="yellow" emissive="yellow" emissiveIntensity={0.5} />
      </mesh>
    )

  const joint = joints[index];
  const color = colors[index % colors.length]
  const linkLength = Math.max(0.6, 1.5 - index * 0.2)
  
  return(
    <Link
      linkLength={linkLength}
      color={color}
      type={joint.type}
      value={joint.type === 'revolute' ? joint.value * DEG : joint.value}
    >
      <ArmChain joints={joints} index={index + 1} colors={colors} />
    </Link>
  )
}

function RobotArm({ joints }){
  return(
    <group position={[0, 0, 0]}>
      {joints[0]?.type === 'prismatic' && (
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.12, 16]} />
          <meshStandardMaterial color={LINK_COLORS[0]} opacity={0.7} transparent />
        </mesh>
      )}

      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
        <meshStandardMaterial color={'#444'} />
      </mesh>

      <group position={[0, 0.22, 0]}>
        <ArmChain joints={joints} index={0} colors={LINK_COLORS} />
      </group>

    </group>
  )

}

export default function App() {


  const DEFAULT_JOINTS = [
    { type: 'revolute', value: 0},
    { type: 'revolute', value: 0},
    { type: 'revolute', value: 0},
  ]

  const getLinkLength = (index) => Math.max(0.6, 1.5 - index * 0.2)

  // const [values, setValues] = useState([0, 0, 0]);
  // const [jointTypes, setJointTypes] = useState(['revolute', 'revolute', 'revolute']);
  const [joints, setJoints] = useState(DEFAULT_JOINTS);

  const linkLengths = joints.map((_, i) => getLinkLength(i))
  const endEffectorPos = computeFK(joints, linkLengths) 



  const addJoint = () => {
    if(joints.length >= LINK_COLORS.length) return;
    setJoints([...joints, {type: 'revolute', value: 0}])
  }

  const removeJoint = () => {
    if(joints.length <= 1) return
    setJoints(joints.slice(0, -1))
  }

  const toggleType = (index) => {
    const next = joints.map((j, i) => 
      i === index ? {type: j.type === 'revolute' ? 'prismatic' : 'revolute', value: 0} : j
    )
    setJoints(next);
  }

  const getLimits = (type) => 
    type === 'revolute' ?
    {min: -180, max: 180, step: 1, unit: '°'} :
    {min: 0, max: 1.5, step: 0.01, unit: 'm'}
  

  const handleValueChange = (index, value) => {
    const next = joints.map((j, i) =>
      i === index ? {...j, value: Number(value)} : j
    )
    setJoints(next);
  }

  const resetValues = () => {
    setJoints(joints.map(j => ({...j, value: 0})))
  }

  return (
    <div style={{width: '100vw', height: '100vh'}}>
      <Canvas camera={{ position: [4, 3, 4], fov: 50}}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={1} castShadow/>
        <RobotArm joints={joints} />

        <Grid
          position={[0, 0, 0]}
          args={[10, 10]}
          cellColor="#555"
          sectionColor="#888"
        />

        <OrbitControls />
      </Canvas>

      <div style={{
        position: 'absolute', top: 20, left: 20,
        background: 'rgba(0,0,0,0.7)', color: 'white',
        padding: '16px', borderRadius: '8px',
        display: 'flex', flexDirection: 'column', gap: '12px',
        minWidth: '220px'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
          Joint Controls
        </div>
        <div style={{ display: 'flex', gap: '6px'}}>
          <button onClick={removeJoint}>-</button>
          <button onClick={addJoint}>+</button>
          <button onClick={resetValues} style={btnStyle}>Reset</button>
        </div>
        
        {joints.map((joint, index) => {
          const limits = getLimits(joint.type);
          return(
            <div key={index}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{fontWeight: 'bold', color: LINK_COLORS[index & LINK_COLORS.length]}}>
                  Joint {index + 1}
                  </span>
                <button onClick={() => toggleType(index)} style={{background: joint.type === 'revolute' ? 'rgba(0, 150, 255, 0.3)' : 'rgba(255, 100, 200, 0.3)',
              border: `1px solid ${joint.type === 'revolute' ? '#2196f3' : 'hotpink'}`,
              color: 'white',
              padding: '2px 8px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '11px',
              letterSpacing: '1px'}}>
                  {joint.type === 'revolute' ? 'Revolute' : 'Prismatic'}
                </button>
              </div>


            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{fontSize: '12px', opacity: 0.7}}>
                {joint.type === 'revolute' ? 'Rotation' : 'Extension'}
                </span>
              <span>
                {joint.type === 'prismatic' ? joint.value.toFixed(2) : joint.value}{limits.unit}
                </span>
            </div>

            <input 
            type="range" min={limits.min} max={limits.max} value={joint.value} step={limits.step} 
            style={{width:'100%', accentColor: LINK_COLORS[index & LINK_COLORS.length]}} onChange={e => handleValueChange(index, e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', opacity: 0.4 }}>
              <span>{limits.min}{limits.unit}</span>
              <span>{limits.max}{limits.unit}</span>
            </div>
          </div>
        )})}
  
      </div>
      <div style={{
        position: 'absolute', bottom: 20, left: 20,
        background: 'rgba(0,0,0,0.7)', color: 'white',
        padding: '16px', borderRadius: '8px',
        minWidth: '220px',
        fontFamily: 'monospace'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '10px', letterSpacing: '1px' }}>
          END EFFECTOR
        </div>
        {['x', 'y', 'z'].map(axis => (
          <div key={axis}
               style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: axis === 'x' ? '#f44336' : axis === 'y' ? '#4caf50' : '#2196f3' }}>
                  {axis.toUpperCase()}
                </span>
                <span>{endEffectorPos[axis]} m</span>
          </div>
        ))}
      </div>
    </div>
    
  )
}