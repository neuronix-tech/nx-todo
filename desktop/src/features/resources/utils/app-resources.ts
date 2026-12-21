import type { Resource } from "@/types/bindings/resources"

export function appResources(resources: Resource[]): Resource[] {
  return resources.filter(({ isProperty }) => !isProperty)
}

export function propertyResources(resources: Resource[]): Resource[] {
  return resources.filter(({ isProperty }) => isProperty)
}

export function openableResources(resources: Resource[]): Resource[] {
  return appResources(resources).filter(({ endedAt }) => endedAt === null)
}
