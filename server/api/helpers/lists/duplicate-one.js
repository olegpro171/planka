/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

module.exports = {
  inputs: {
    record: {
      type: 'ref',
      required: true,
    },
    values: {
      type: 'json',
      required: true,
    },
    project: {
      type: 'ref',
      required: true,
    },
    actorUser: {
      type: 'ref',
      required: true,
    },
    request: {
      type: 'ref',
    },
  },

  async fn(inputs) {
    const { values } = inputs;

    if (!values.name) {
      const t = sails.helpers.utils.makeTranslator(inputs.actorUser.language);
      values.name = `${inputs.record.name} (${t('copy')})`;
    }

    const list = await sails.helpers.lists.createOne.with({
      project: inputs.project,
      values: {
        type: inputs.record.type,
        position: values.position,
        name: values.name,
        board: values.board,
      },
      actorUser: inputs.actorUser,
      request: inputs.request,
    });

    const cards = await Card.qm.getByListId(inputs.record.id);

    const nextCards = [];
    const cardMemberships = [];
    const cardLabels = [];
    const taskLists = [];
    const tasks = [];
    const attachments = [];
    const customFieldGroups = [];
    const customFields = [];
    const customFieldValues = [];

    // eslint-disable-next-line no-restricted-syntax
    for (const card of cards) {
      // eslint-disable-next-line no-await-in-loop
      const result = await sails.helpers.cards.duplicateOne.with({
        project: inputs.project,
        board: values.board,
        list: inputs.record,
        record: card,
        values: {
          list,
          position: card.position,
          name: card.name,
          creatorUser: inputs.actorUser,
        },
        request: inputs.request,
      });

      nextCards.push(result.card);
      cardMemberships.push(...result.cardMemberships);
      cardLabels.push(...result.cardLabels);
      taskLists.push(...result.taskLists);
      tasks.push(...result.tasks);
      attachments.push(...result.attachments);
      customFieldGroups.push(...result.customFieldGroups);
      customFields.push(...result.customFields);
      customFieldValues.push(...result.customFieldValues);
    }

    return {
      list,
      cards: nextCards,
      cardMemberships,
      cardLabels,
      taskLists,
      tasks,
      attachments,
      customFieldGroups,
      customFields,
      customFieldValues,
    };
  },
};
