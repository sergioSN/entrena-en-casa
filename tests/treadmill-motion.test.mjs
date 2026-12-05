// @linked docs/specs/2026-12-05-treadmill-silhouette-design.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDemo, sampleRig } from '../motion.mjs';

const length = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
const cross = ({root,joint,end}) =>
  (joint[0]-root[0])*(end[1]-joint[1]) - (joint[1]-root[1])*(end[0]-joint[0]);

test('SIL-1: treadmill gaits alternate, hold leg lengths and preserve knee flexion', () => {
  const slow = getDemo('cinta-warm');
  assert.equal(slow,getDemo('cinta-rest'));
  assert.equal(slow,getDemo('cinta-cool'));
  const fast = getDemo('cinta-walk'), trot = getDemo('cinta-trot');
  assert.ok(slow.duration > fast.duration && fast.duration > trot.duration);
  for (const gait of [slow,fast,trot]) {
    let doubleSupport = false, flight = false, nearSupport = false, farSupport = false;
    for (let i=0; i<240; i++) {
      const {legs,arms} = sampleRig(gait,gait.duration*i/240);
      const contacts = legs.map(leg => Math.abs(leg.end[1]-146)<.001);
      doubleSupport ||= contacts.every(Boolean);
      flight ||= contacts.every(contact=>!contact);
      nearSupport ||= contacts[0] && !contacts[1];
      farSupport ||= !contacts[0] && contacts[1];
      for (const leg of legs) {
        assert.ok(Math.abs(length(leg.root,leg.joint)-30)<.001);
        assert.ok(Math.abs(length(leg.joint,leg.end)-29)<.001);
        assert.ok(cross(leg)>=-.001, 'the knee bends forward relative to the hip–ankle line');
        assert.ok(leg.end[1]<=146.001, 'ankle stays above deck');
        assert.ok(length(leg.end,leg.target)<.001, 'planted foot reaches its target');
      }
      const relative = segments => segments.map(limb => limb.end[0]-limb.root[0]);
      const [nearFoot,farFoot] = relative(legs);
      const [nearHand,farHand] = relative(arms);
      assert.ok((nearFoot-farFoot)*(nearHand-farHand)<=.001);
    }
    assert.ok(nearSupport && farSupport);
    assert.equal(doubleSupport,gait!==trot);
    assert.equal(flight,gait===trot);
    assert.deepEqual(sampleRig(gait,0),sampleRig(gait,gait.duration));
  }
});
