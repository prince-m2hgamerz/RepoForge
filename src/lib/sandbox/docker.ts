import Docker from "dockerode";

const docker = new Docker();

export const createSandbox = async (image: string = "node:20-slim") => {
  const container = await docker.createContainer({
    Image: image,
    Tty: true,
    Cmd: ["/bin/bash"],
    HostConfig: {
      Memory: 1024 * 1024 * 512, // 1GB
      CpuQuota: 50000, // 0.5 CPU
    },
  });

  await container.start();
  return container;
};

export const executeInSandbox = async (container: Docker.Container, cmd: string[]) => {
  const exec = await container.exec({
    Cmd: cmd,
    AttachStdout: true,
    AttachStderr: true,
  });

  const stream = await exec.start({});
  
  return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
    let stdout = "";
    let stderr = "";

    container.modem.demuxStream(stream, {
      write: (data: Buffer) => (stdout += data.toString()),
    } as any, {
      write: (data: Buffer) => (stderr += data.toString()),
    } as any);

    stream.on("end", () => resolve({ stdout, stderr }));
    stream.on("error", (err) => reject(err));
  });
};

export const destroySandbox = async (container: Docker.Container) => {
  await container.stop();
  await container.remove();
};
