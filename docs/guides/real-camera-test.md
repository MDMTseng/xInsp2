# Test with real cameras

How to try a camera plugin on a machine without leaving a trace on it. The plugin's own checklist has the details of the camera.

**Before**

1. Find out what each camera's output lines drive. A camera with its strobe output on pulses at every exposure, so it must not run free.
2. Close every other program that uses the cameras. Two programs cannot hold one camera.
3. Read and store every setting of every camera, before the first write.
4. Keep outputs to the equipment switched off. They are off by default.

**Run, in this order**

1. One trigger, one camera. Exactly one result, and look at the image.
2. Each camera alone, then all armed with one triggered at a time: each trigger reaches only its own camera.
3. Cameras that send **at the same time**. A test with one camera at a time does not show transfer problems.
4. Triggers near and above the camera's limit. Every trigger gives one result: an image, or a fault that says why.
5. A script slower than the triggers: the queue stays within its limit and the line says `degraded`.
6. Live setting changes, save, recompile, and a killed backend. Trigger mode must be back before the camera sends.
7. Loss of a camera: pull the cable. Disabling the device in Windows is a substitute if nobody is on site, but it does not show bad contacts.
8. Hours at the production rate. Compare the number of triggers with the number of results, and watch private memory, handles and threads.

**After**

Stop triggering, write the stored settings back, read them again and compare, then release the cameras. Do not save to the camera's user sets.

**What to distrust**

- "Connected, streaming, no error" while no frames arrive. Look at the frame count.
- An image that is the same as the one before. Compare the frame number, not the picture.
- A missing result: the number of triggers must come from the trigger source, not from the camera.
