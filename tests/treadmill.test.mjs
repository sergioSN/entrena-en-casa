import test from 'node:test';
import assert from 'node:assert/strict';
import {buildTreadmill} from '../treadmill.mjs';
import {SessionClock} from '../timer.mjs';

for (const [minutes,warm,rounds,work,rest] of [[5,120,1,20,40],[15,300,3,30,70],[30,300,8,45,105]]) {
  for (const mode of ['walk','intervals']) {
    test(`CIN-2: ${minutes} min ${mode} has exact stages and a walking recovery`, () => {
      const steps=buildTreadmill(minutes,mode);
      assert.equal(steps[0].kind,'warm');
      assert.equal(steps.at(-1).kind,'cool');
      assert.equal(steps[0].seconds,warm);
      assert.equal(steps.at(-1).seconds,warm);
      assert.equal(steps.length,2+rounds*2);
      assert.equal(steps.reduce((total,step)=>total+step.seconds,0),minutes*60);
      for (let index=1;index<steps.length-1;index+=2) {
        assert.equal(steps[index].seconds,work);
        assert.equal(steps[index].key,mode==='walk'?'cinta-walk':'cinta-trot');
        assert.equal(steps[index+1].seconds,rest);
        assert.equal(steps[index+1].key,'cinta-rest');
        assert.match(steps[index+1].instructions,/camin/i);
      }
      if (mode==='walk') assert.ok(steps.every(step=>!JSON.stringify(step).match(/trot/i)));
      let now=0;
      const clock=new SessionClock(steps,()=>now);
      clock.start();
      now=minutes*60000-1;
      assert.equal(clock.tick().status,'running');
      now++;
      assert.equal(clock.tick().status,'finished');
    });
  }
}
test('CIN-2: reject invalid duration and mode', () => {
  assert.throws(()=>buildTreadmill(10,'walk'),RangeError);
  assert.throws(()=>buildTreadmill(5,'unknown'),RangeError);
});
