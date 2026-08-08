type PrismaModel = {
  findMany: (args?: unknown) => Promise<unknown>;
  findUnique: (args: unknown) => Promise<unknown>;
  create: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
  delete: (args: unknown) => Promise<unknown>;
};

export const findAll = <T extends PrismaModel>(
  model: T,
  args?: Parameters<T['findMany']>[0],
) => {
  return model.findMany(args);
};

export const findById = <T extends PrismaModel>(
  model: T,
  id: number,
  args?: Omit<Parameters<T['findUnique']>[0], 'where'>,
) => {
  return model.findUnique({
    where: { id },
    ...args,
  });
};

export const createOne = <T extends PrismaModel>(
  model: T,
  data: Parameters<T['create']>[0] extends { data: infer D } ? D : never,
  args?: Omit<Parameters<T['create']>[0], 'data'>,
) => {
  return model.create({
    data,
    ...args,
  });
};

export const updateOne = <T extends PrismaModel>(
  model: T,
  id: number,
  data: Parameters<T['update']>[0] extends { data: infer D } ? D : never,
  args?: Omit<Parameters<T['update']>[0], 'where' | 'data'>,
) => {
  return model.update({
    where: { id },
    data,
    ...args,
  });
};

export const deleteOne = <T extends PrismaModel>(model: T, id: number) => {
  return model.delete({
    where: { id },
  });
};
