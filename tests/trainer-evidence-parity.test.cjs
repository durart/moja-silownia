const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const safety=require('../preview/assistant/recommendation-safety.js');
const trainer=require('../preview/assistant/trainer-preparation.js');
const explanation=require('../preview/assistant/adaptive-explanation.js');

test('reference selection and protected series match reviewed label-independent behavior',t=>{
  t.mock.method(Date,'now',()=>Date.parse('2026-12-18T12:00:00Z'));
  const machine={id:'raise',equipment:'Maszyna',equipmentLabel:'Maszyna A',equipmentStepKg:2.5};
  const other={...machine,equipmentLabel:'Maszyna B'};
  const make=(days,exercise,sets,sessionMode='standard',planId='A')=>({
    date:new Date(Date.now()-days*86400000).toISOString(),sessionMode,sets:sets.map(([weight,reps,rir],index)=>({
      exerciseId:'raise',weight,reps,rir,setType:'W',equipmentIdentity:safety.equipmentIdentity(exercise),
      ...(planId?{planId,planSlotIndex:3,planSetIndex:index}:{manualSetIndex:index})
    }))
  });
  const clean=[[73,12,2],[73,12,2]], goal={sets:2,reps:'12-15',rir:1};
  const history=[make(1,other,[[92,15,3],[92,15,3]]),make(2,machine,[[80,12,4],[80,12,4]],'recovery'),
    make(3,machine,clean,'standard',null),make(6,machine,clean)];
  const base={exercise:machine,sessions:history,target:goal,planId:'B',slotIndex:3,acrossPlans:true};
  const inputs=[base,{...base,acrossPlans:false},{...base,planId:null,slotIndex:null,target:null},
    {...base,sessionMode:'recovery',adaptiveRecovery:true},{...base,activeFlag:'pain'},
    {...base,exercise:{...machine,equipmentLabel:'Nieznana'}},{...base,sessions:[]},
    {...base,protectedRows:[{completed:true,weight:55,reps:9,rir:2,setType:'W'}]},
    {...base,suppressProgression:true},{...base,target:{...goal,sets:3}},
    {...base,target:{...goal,sets:3},sessions:[make(3,machine,[[73,8,1],[73,10,1]])]}];
  const snapshot=inputs.map(input=>{
    const before=structuredClone(input), prepared=trainer.prepare(input);
    assert.deepEqual(input,before,'input remains unchanged');
    return [prepared,explanation.ipeView(prepared.advice,{applied:true,rows:prepared.rows})];
  });
  const digest=createHash('sha256').update(JSON.stringify(snapshot)).digest('hex');
  // Labels are deliberately no longer part of equipment comparison. The renamed
  // fixture must produce identical results to the same exercise without renaming.
  assert.deepEqual(snapshot[0],snapshot[5]);
  assert.equal(digest,'e5cf708454cacab478ba46577269d304917d7d0b5945e1aa97abecab11da8509');
});
